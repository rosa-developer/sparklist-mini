"use client";

import { useEffect, useState } from "react";
import { getDocs, collection } from "firebase/firestore";
import Link from "next/link";
import { db } from "@/lib/firebase"; // correct import

export default function ListingsPage() {
  const [listings, setListings] = useState<any[]>([]);

  useEffect(() => {
    const fetchListings = async () => {
      const snapshot = await getDocs(collection(db, "listings"));
      const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setListings(data);
    };
    fetchListings();
  }, []);

  return (
    <div>
      <h1>All Listings</h1>

      {listings.map((listing) => (
        <div key={listing.id}>
          <h2>{listing.title}</h2>
          <p>${listing.price}</p>
          <p>{listing.description}</p>

          {listing.imageUrl && (
            <img src={listing.imageUrl} alt={listing.title} width={300} />
          )}

          <Link href={`/listings/${listing.id}`}>View Details</Link>
        </div>
      ))}
    </div>
  );
}
