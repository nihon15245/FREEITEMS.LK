"use client";
import React, { Suspense, useEffect, useState } from "react";
import ProtectedRoute from "../components/functions/ProtectedRoute";
import Navbar from "../components/layouts/Navbar";
import Image from "next/image";
import { citiesByDistrictList } from "../data/location";
import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytes,
} from "firebase/storage";
import {
  addDoc,
  collection,
  doc,
  getDoc,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { db, storage } from "@/firebase/firebase.config";
import { useAuth } from "@/context/AuthContext";
import { XIcon } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { OtherData } from "../data/otherData";

const MAX_IMAGES = 5;
const MAX_SIZE = 5 * 1024 * 1024;

function PostContent() {
  // hooks
  const router = useRouter();
  const searchParams = useSearchParams();

  // assign
  const { user } = useAuth();
  const id = searchParams.get("id");
  const isEditMode = !!id;
  const citiesByDistrict = citiesByDistrictList;
  const CONDITION_OPTIONS = OtherData.conditions;
  const CATEGORIES_OPTIONS = OtherData.categories;

  // useStates
  const [success, setSuccess] = useState(false);
  const [deletedImages, setDeletedImages] = useState([]);
  const [formData, setFormData] = useState({
    category: "",
    district: "",
    city: "",
    condition: "",
    title: "",
    brand: "",
    model: "",
    description: "",
    phone: "",
  });
  const [images, setImages] = useState([]);
  const [error, setError] = useState({});
  const [checkbox, setCheckbox] = useState(false);
  const [loading, setLoading] = useState(false);

  // fetch data if in edit mode
  useEffect(() => {
    const fetchItem = async () => {
      if (!id) {
        setFormData({
          category: "",
          district: "",
          city: "",
          condition: "",
          title: "",
          brand: "",
          model: "",
          description: "",
          phone: "",
        });
        setError({});
        images.forEach((img) => URL.revokeObjectURL(img.preview));
        setImages([]);
        return;
      }
      try {
        const docRef = doc(db, "items", id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          // set the data
          setFormData({
            category: data.category || "",
            district: data.district || "",
            city: data.city || "",
            condition: data.condition || "",
            title: data.title || "",
            brand: data.brand || "",
            model: data.model || "",
            description: data.description || "",
            phone: data.phone || "",
          });
          // load the images
          setImages(
            (data.images || []).map((url) => ({
              file: null,
              preview: url,
              isExisting: true,
            })),
          );
        }
      } catch (err) {
        setError((prev) => ({
          ...prev,
          Edit: "Loading item failed for editing.",
        }));
        console.log(err.message);
      }
    };
    fetchItem();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "district") {
      setFormData((prev) => ({
        ...prev,
        district: value,
        city: "", // reset city
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }

    if (name === "checkbox") {
      setCheckbox(e.target.checked);

      if (e.target.checked) {
        setError((prev) => ({ ...prev, checkbox: "" }));
      }
    }

    setError((prevData) => ({
      ...prevData,
      [name]: "",
    }));
  };

  // handle image selecting
  const handleImage = (e) => {
    setError((prev) => ({ ...prev, images: undefined }));
    const files = Array.from(e.target.files);

    if (images.length + files.length > MAX_IMAGES) {
      setError((prev) => ({ ...prev, images: "Maximum 5 images allowed." }));
      return;
    }

    for (const file of files) {
      // validate file type
      if (!file.type || !file.type.startsWith("image/")) {
        setError((prev) => ({
          ...prev,
          images: "Only image files are allowed.",
        }));
        return;
      }

      // validate file size
      if (file.size > MAX_SIZE) {
        setError((prev) => ({
          ...prev,
          images: "Each image must be smaller than 5MB.",
        }));
        return;
      }
    }

    const imagePreviews = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));

    setImages((prev) => [...prev, ...imagePreviews]);
    e.target.value = "";
  };

  // handle the post request
  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};

    // trim
    const cleanedData = {
      ...formData,
      title: formData.title.trim(),
      brand: formData.brand.trim(),
      model: formData.model.trim(),
      description: formData.description.trim(),
      phone: formData.phone.trim(),
    };

    // validation
    if (!cleanedData.category) newErrors.category = "Select a category.";
    if (!cleanedData.district) newErrors.district = "Select a district.";
    if (!cleanedData.city) newErrors.city = "Select a city.";
    if (!cleanedData.condition) newErrors.condition = "Select a condition.";
    if (!cleanedData.title) {
      newErrors.title = "Please enter a title.";
    } else if (cleanedData.title.length < 5) {
      newErrors.title = "Title must be at least 5 characters.";
    } else if (cleanedData.title.length > 80) {
      newErrors.title = "Title must be under 80 characters.";
    }
    if (!cleanedData.description) {
      newErrors.description = "Please add a description.";
    } else if (cleanedData.description.length < 20) {
      newErrors.description = "Description must be at least 20 characters.";
    }
    const phoneRegex = /^07\d{8}$/;
    if (!cleanedData.phone) {
      newErrors.phone = "Please add a phone number.";
    } else if (!phoneRegex.test(cleanedData.phone)) {
      newErrors.phone = "Enter a valid phone number";
    }
    if (images.length === 0) newErrors.images = "Upload at least one image.";
    if (!checkbox) newErrors.checkbox = "Please agree to our terms.";
    if (cleanedData.brand && cleanedData.brand.length > 50) {
      newErrors.brand = "Brand name too long.";
    }
    if (cleanedData.model && cleanedData.model.length > 50) {
      newErrors.model = "Model name too long.";
    }

    setError(newErrors);
    if (Object.keys(newErrors).length > 0) return;
    let uploadedImages = [];

    // adding to db
    try {
      setLoading(true);
      uploadedImages = await uploadImages();
      for (const url of deletedImages) {
        try {
          const imgRef = ref(storage, url);
          await deleteObject(imgRef);
        } catch (err) {
          console.log("Failed to delete the inage", err.message);
        }
      }
      const imageUrls = uploadedImages.map((img) => img.url);
      if (isEditMode) {
        await updateDoc(doc(db, "items", id), {
          ...cleanedData,
          images: imageUrls,
          updatedAt: serverTimestamp(),
        });
      } else {
        await addDoc(collection(db, "items"), {
          ...cleanedData,
          images: imageUrls,
          searchableTitle: cleanedData.title.toLowerCase(),
          status: "available",
          views: 0,
          favoritesCount: 0,
          ownerId: user.uid,
          ownerName: user.displayName ? user.displayName.split(" ")[0] : "User",
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      setFormData({
        category: "",
        district: "",
        city: "",
        condition: "",
        title: "",
        brand: "",
        model: "",
        description: "",
        phone: "",
      });
      setError({});
      images.forEach((img) => URL.revokeObjectURL(img.preview));
      setImages([]);
      if (isEditMode) {
        router.push("/dashboard");
      } else {
        setSuccess(true);
      }
    } catch (err) {
      // delete images if failed
      try {
        for (const img of uploadedImages) {
          const imgRef = ref(storage, img.path);
          await deleteObject(imgRef);
        }
      } catch (err) {
        console.log("image cleanup failed.");
      }
      setError((prev) => ({
        ...prev,
        submit: "Failed to create post. Please try again.",
      }));
    } finally {
      setLoading(false);
    }
  };

  // handle Upload images to cloud
  const uploadImages = async () => {
    const uploadedImages = [];
    try {
      for (const img of images) {
        //  Skip already uploaded images
        if (img.isExisting) {
          uploadedImages.push({ url: img.preview, path: null });
          continue;
        }
        const file = img.file;

        if (file.size > MAX_SIZE) {
          setError((prev) => ({
            ...prev,
            images: "Each image must be smaller than 3MB.",
          }));
          throw new Error("Image too large");
        }

        if (!file.type || !file.type.startsWith("image/")) {
          setError((prev) => ({
            ...prev,
            images: "Only image files are allowed.",
          }));
          throw new Error("Invalid file type");
        }
        const filePath = `items/${user.uid}/${Date.now()}-${Math.random()}-${file.name}`;
        const storageRef = ref(storage, filePath);
        await uploadBytes(storageRef, file);
        const url = await getDownloadURL(storageRef);
        uploadedImages.push({
          url: url,
          path: filePath,
        });
      }
      return uploadedImages;
    } catch (err) {
      setError((prev) => ({
        ...prev,
        images: "Failed to upload images. Please try again.",
      }));
      throw err;
    }
  };

  return (
    <div>
      <Navbar />
      <ProtectedRoute>
        <div className="w-full min-h-fit flex justify-center">
          <form
            className="w-full max-w-7xl bg-white my-5 mx-2 sm:mt-5 mt-1 md:mx-5 shadow-gray-500 shadow-xl"
            onSubmit={handleSubmit}
          >
            <div className="flex w-full justify-between p-5 border-b-6 border-gray-200">
              <div className="m-1">
                <h1 className="text-lg font-bold sm:text-xl ">Create a Post</h1>
                <p className="text-sm text-gray-500">Make it usable again.</p>
              </div>
              <div>
                <select
                  name="category"
                  id="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="text-center border-primary-600 border-2 px-2 py-2 ml-5"
                  required
                >
                  <option defaultValue={true} hidden>
                    Select Category
                  </option>
                  {CATEGORIES_OPTIONS.map((cat) => (
                    <option value={cat} key={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                {error.category && (
                  <p className="text-sm text-danger ml-5">{error.category}</p>
                )}
              </div>
            </div>
            <div className="border-b-6 border-gray-200 max-w-5xl py-10 p-5 mx-auto space-y-5">
              <h2 className="text-lg max-w-5xl font-bold">Location Details</h2>
              <div className="mx-auto flex justify-between items-center">
                <label htmlFor="district">District</label>
                <select
                  name="district"
                  id="district"
                  className="text-center border-primary-600 border-2 w-8/12 md:w-lg px-5 py-2"
                  value={formData.district}
                  onChange={handleChange}
                >
                  <option defaultValue={true} hidden>
                    Select District
                  </option>
                  {Object.keys(citiesByDistrict).map((dist) => (
                    <option key={dist} value={dist}>
                      {dist}
                    </option>
                  ))}
                </select>
              </div>
              {error.district && (
                <p className="flex justify-end text-sm text-danger ml-5">
                  {error.district}
                </p>
              )}
              <div className="mx-auto flex justify-between items-center">
                <label htmlFor="city">City</label>
                <select
                  name="city"
                  id="city"
                  className="text-center border-primary-600 border-2 w-8/12 md:w-lg px-5 py-2"
                  value={formData.city}
                  onChange={handleChange}
                  disabled={!formData.district}
                >
                  <option value="" hidden>
                    {formData.district
                      ? "Select City"
                      : "Select District First"}
                  </option>

                  {formData.district &&
                    citiesByDistrict[formData.district]?.map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                </select>
              </div>
              {error.city && (
                <p className="flex justify-end text-sm text-danger ml-5">
                  {error.city}
                </p>
              )}
            </div>
            <div className="max-w-5xl border-b-6 border-gray-200 py-10 p-5 mx-auto space-y-5">
              <h2 className="text-lg font-bold">Item Details</h2>
              <div className="max-w-5xl mx-auto mt-5 sm:mt-10 flex justify-between items-center">
                <label htmlFor="condition">Item Condition</label>
                <select
                  name="condition"
                  id="condition"
                  value={formData.condition}
                  onChange={handleChange}
                  className="text-center border-primary-600 border-2 md:w-lg px-5 py-2"
                >
                  <option defaultValue={true} hidden>
                    Select Condition
                  </option>
                  {CONDITION_OPTIONS.map((con) => (
                    <option value={con} key={con}>
                      {con}
                    </option>
                  ))}
                </select>
              </div>
              {error.condition && (
                <p className="flex justify-end text-sm text-danger ml-5">
                  {error.condition}
                </p>
              )}
              <label htmlFor="title">Title</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                className={`mb-0 block w-full py-1 px-2 text-gray-700 sm:py-2 border-2 ${error.title ? `border-danger` : `border-primary-600`}`}
                placeholder={error.title ? error.title : "Make it shorter."}
              />
              {error.title ? (
                <p className="text-sm text-danger">{error.title}</p>
              ) : (
                <div className=""></div>
              )}
              <div className="max-w-5xl mx-auto space-y-5">
                <label htmlFor="brand">Brand (Optional)</label>
                <input
                  type="text"
                  name="brand"
                  value={formData.brand}
                  onChange={handleChange}
                  className={`mb-0 block w-full py-1 px-2 text-gray-700 sm:py-2 border-2 ${error.brand ? `border-danger` : `border-primary-600`}`}
                  placeholder="Brand of the item if available."
                />
                {error.brand ? (
                  <p className="text-sm text-danger">{error.brand}</p>
                ) : (
                  <div className=""></div>
                )}
                <label htmlFor="model">Model (Optional)</label>
                <input
                  type="text"
                  name="model"
                  value={formData.model}
                  onChange={handleChange}
                  className={`mb-0 block w-full py-1 px-2 text-gray-700 sm:py-2 border-2 ${error.model ? `border-danger` : `border-primary-600`}`}
                  placeholder="Model of the item if available."
                />
                {error.model ? (
                  <p className="text-sm text-danger">{error.model}</p>
                ) : (
                  <div className=""></div>
                )}
              </div>
              <label htmlFor="description">Description</label>
              <textarea
                type="text"
                name="description"
                value={formData.description}
                onChange={handleChange}
                className={`mb-0 block border-2 w-full py-1 px-2 text-gray-700 ${error.description ? `border-danger` : `border-primary-600`}`}
                rows="10"
                placeholder={
                  error.description
                    ? error.description
                    : "Give a better description."
                }
              />
              {error.description ? (
                <p className="text-sm text-danger">{error.description}</p>
              ) : (
                <div className=""></div>
              )}
            </div>
            <div className="border-b-6 border-gray-200 max-w-5xl py-10 p-5 mx-auto">
              <div className="">
                <h2 className="text-lg font-bold">Images</h2>
                <p className="text-gray-400 text-sm mb-5">
                  Try to upload clear images for a better preview.
                </p>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={(e) => handleImage(e)}
                  className="block w-full border-2 border-primary-600 p-2"
                />
                {error.images && (
                  <p className="text-sm text-danger">{error.images}</p>
                )}
              </div>
              {images.length > 0 && (
                <div className="max-w-5xl p-5 mx-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {images.map((img, index) => (
                    <div key={index} className="relative">
                      <Image
                        src={img.preview}
                        alt="preview"
                        width={300}
                        height={200}
                        className="w-full h-40 object-cover rounded"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (images[index].isExisting) {
                            setDeletedImages((prev) => [
                              ...prev,
                              images[index].preview,
                            ]);
                          }
                          URL.revokeObjectURL(images[index].preview);
                          setImages((prev) =>
                            prev.filter((_, i) => i !== index),
                          );
                        }}
                        className="absolute top-1 right-1 bg-danger text-white px-2 py-1 text-xs rounded cursor-pointer"
                      >
                        delete
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="max-w-5xl py-10 p-5 mx-auto space-y-5">
              <h2 className="text-lg font-bold">Contact Details</h2>
              <label htmlFor="phone">Phone Number</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, "");
                  handleChange({ target: { name: "phone", value } });
                }}
                maxLength="10"
                className={`mb-0 block border-2 w-full py-1 px-2 text-gray-700 sm:py-2 ${error.phone ? `border-danger` : `border-primary-600`}`}
                placeholder="Please add a active number."
              />

              {error.phone ? (
                <p className="text-sm text-danger">{error.phone}</p>
              ) : (
                <div className=""></div>
              )}
              <div className="mt-8">
                <input
                  type="checkbox"
                  name="checkbox"
                  id="checkbox"
                  className="mr-2 cursor-pointer"
                  checked={checkbox}
                  onChange={handleChange}
                />
                <label htmlFor="checkbox">
                  I agree to FREEITEMS.LK{" "}
                  <span className="text-blue-500">Terms & Conditions</span>.
                </label>
                {error.checkbox && (
                  <p className="flex justify-start text-sm text-danger">
                    {error.checkbox}
                  </p>
                )}
                {error.submit && (
                  <p className="flex justify-center text-sm text-danger">
                    {error.submit}
                  </p>
                )}
                <button
                  type="submit"
                  className="block sm:w-3xs w-full mt-3  bg-primary-600 text-white py-2 mx-auto cursor-pointer disabled:cursor-not-allowed"
                  disabled={loading}
                >
                  {loading
                    ? isEditMode
                      ? "Updating..."
                      : "Posting..."
                    : isEditMode
                      ? "Update Ad"
                      : "Post Ad"}
                </button>
              </div>
            </div>
          </form>
        </div>
        {success && (
          <div
            className="fixed top-4 right-4 max-w-sm w-full bg-white border border-green-200 rounded-lg shadow-xl p-4 flex items-start space-x-3 z-50"
            role="alert"
          >
            <div
              className="shrink-0 text-green-500 my-auto cursor-pointer"
              onClick={() => setSuccess(false)}
            >
              <XIcon />
            </div>
            <div>
              <p className="font-bold text-green-800">Thanks!</p>
              <p className="text-sm text-green-600">
                {isEditMode
                  ? "Successfully updated the Item. Thanks for updating."
                  : "Successfully added New Item. Thanks for sharing."}
              </p>
            </div>
          </div>
        )}
      </ProtectedRoute>
    </div>
  );
}

export default function Post() {
  return (
    <Suspense
      fallback={
        <div>
          <Navbar />
          <div className="mx-auto max-w-5xl px-4 py-10 text-sm font-semibold text-gray-500">
            Loading form...
          </div>
        </div>
      }
    >
      <PostContent />
    </Suspense>
  );
}
