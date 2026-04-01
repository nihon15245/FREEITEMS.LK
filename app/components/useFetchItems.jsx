"use client";
import React, { useEffect } from "react";
import {
  collection,
  getDocs,
  limit,
  orderBy,
  query,
  where,
} from "firebase/firestore";
import { db } from "@/firebase/firebase.config";

export default function useFetchItems(
  setItems,
  setLoading,
  argOne,
  argTwo,
  argThree,
  createdAt,
  desc,
  howMany,
  setError,
) {
  useEffect(() => {
    const fetchItems = async () => {
      if (argOne && argTwo && argThree && createdAt && desc) {
        if (howMany) {
          try {
            const q = query(
              collection(db, "items"),
              where(argOne, argTwo, argThree),
              orderBy(createdAt, desc),
              limit(howMany),
            );
            const snapshot = await getDocs(q);
            const itemsList = snapshot.docs.map((doc) => ({
              id: doc.id,
              ...doc.data(),
            }));
            setItems(itemsList);
          } catch (err) {
            setError("Something went wrong. Please try again.");
          } finally {
            setLoading(false);
          }
        } else {
          try {
            const q = query(
              collection(db, "items"),
              where(argOne, argTwo, argThree),
              orderBy(createdAt, desc),
            );
            const snapshot = await getDocs(q);
            const itemsList = snapshot.docs.map((doc) => ({
              id: doc.id,
              ...doc.data(),
            }));
            setItems(itemsList);
          } catch (err) {
            setError("Something went wrong. Please try again.");
          } finally {
            setLoading(false);
          }
        }
      } else {
        return;
      }
    };
    fetchItems();
  }, [
    setItems,
    setLoading,
    argOne,
    argTwo,
    argThree,
    createdAt,
    desc,
    howMany,
  ]);
}

// fetchItems(setItems,setLoading,"status","==","available","createdAt","desc",20,);
