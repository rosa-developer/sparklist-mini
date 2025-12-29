"use client";
import { useEffect, useState } from "react";
import { auth, db } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { collection, query, where, getDocs } from "firebase/firestore";

export default function MyListingsPage() {
  const [user, setUser] = useState<any>(null);
  const [listings, setListings] = useState<any[]>([]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        const q = query(
          collection(db, "listings"),
          where("userId", "==", u.uid)
        );
        const snapshot = await getDocs(q);
        setListings(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      }
    });
    return () => unsub();
  }, []);

  if (!user) return <p>Please log in to see your listings.</p>;

  return (
    <div>
      <h1>My Listings</h1>
      {listings.map(l => (
        <div key={l.id}>
          <h2>{l.title}</h2>
          <p>${l.price}</p>
        </div>
      ))}
    </div>
  );
}
