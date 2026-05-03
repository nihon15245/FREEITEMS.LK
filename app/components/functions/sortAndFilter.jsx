import { db } from "@/firebase/firebase.config";
import { collection, getDocs, orderBy, query, where } from "firebase/firestore";

export default async function sortAndFilter(
  value,
  sortType,
  category,
  district,
  selectedCities,
) {
  if (!value || value.trim() === "") {
    return [];
  }

  const lowercaseSearchTitle = value.toLowerCase();
  const wordsInLowercaseSearchTitle = lowercaseSearchTitle.split(" ");

  try {
    let constraints = [
      where("searchableTitle", ">=", wordsInLowercaseSearchTitle[0]),
      where("searchableTitle", "<=", wordsInLowercaseSearchTitle[0] + "\uf8ff"),
      orderBy("searchableTitle"),
      orderBy("createdAt", "desc"),
    ];
    // category filtering
    if (category && category !== "none") {
      constraints.push(where("category", "==", category));
    }
    // filter by district
    if (district && district !== "all") {
      constraints.push(where("district", "==", district));
    }

    const q = query(collection(db, "items"), ...constraints);

    const snapshot = await getDocs(q);
    const filteredItemsArray = snapshot.docs.map((item) => ({
      id: item.id,
      ...item.data(),
    }));

    let reFilteredItemsArray = filteredItemsArray.filter((item) =>
      wordsInLowercaseSearchTitle.every((word) =>
        item.searchableTitle?.includes(word),
      ),
    );

    if (selectedCities && selectedCities.length > 0) {
      reFilteredItemsArray = reFilteredItemsArray.filter((item) =>
        selectedCities.includes(item.city),
      );
    }

    // sort func
    const getScore = (title, words) => {
      let score = 0;
      words.forEach((word) => {
        if (title.includes(word)) score += 10;
      });

      if (title.includes(words.join(" "))) score += 20;

      score += Math.max(0, 50 - title.length);

      return score;
    };

    // sort
    if (sortType === "best") {
      reFilteredItemsArray.sort((a, b) => {
        return (
          getScore(b.searchableTitle, wordsInLowercaseSearchTitle) -
          getScore(a.searchableTitle, wordsInLowercaseSearchTitle)
        );
      });
    }
    if (sortType === "newest") {
      reFilteredItemsArray.sort((a, b) => {
        return b.createdAt?.seconds - a.createdAt?.seconds;
      });
    }
    if (sortType === "oldest") {
      reFilteredItemsArray.sort((a, b) => {
        return a.createdAt?.seconds - b.createdAt?.seconds;
      });
    }

    return reFilteredItemsArray;
  } catch (err) {
    console.log(err);
    return [];
  }
}
