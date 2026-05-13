"use client";
import { useCallback, useState } from "react";
import {
  collection,
  getDocs,
  limit,
  orderBy,
  query,
  startAfter,
  where,
} from "firebase/firestore";
import { db } from "@/firebase/firebase.config";

export default function useFetchItems() {
  const [lastDoc, setLastDoc] = useState(null);

  const fetchItems = useCallback(
    async (
      setItems,
      setLoading,
      argOne,
      argTwo,
      argThree,
      createdAt,
      desc,
      howMany,
      setHasMore,
      setError,
      loadMore = false,
    ) => {
      if (argOne && argTwo && argThree && createdAt && desc) {
        try {
          setLoading(true);
          let q = query(
            collection(db, "items"),
            where(argOne, argTwo, argThree),
            orderBy(createdAt, desc),
            limit(howMany),
          );
          if (lastDoc && loadMore) {
            q = query(
              collection(db, "items"),
              where(argOne, argTwo, argThree),
              orderBy(createdAt, desc),
              startAfter(lastDoc),
              limit(howMany),
            );
          }
          const snapshot = await getDocs(q);
          const itemsList = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }));

          if (loadMore) {
            setItems((prev) => [...prev, ...itemsList]);
          } else {
            setItems(itemsList);
            setHasMore(true);
          }

          const lastVisibility =
            snapshot.docs.length > 0
              ? snapshot.docs[snapshot.docs.length - 1]
              : null;
          setLastDoc(lastVisibility);

          if (snapshot.docs.length < howMany) {
            setHasMore(false);
          }
        } catch (err) {
          setError(err);
        } finally {
          setLoading(false);
        }
      } else {
        return;
      }
    },
    [lastDoc],
  );

  return { fetchItems };
}

// fetchItems(setItems,setLoading,"status","==","available","createdAt","desc",20,);
