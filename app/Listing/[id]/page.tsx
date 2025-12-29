"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { db, auth } from "@/lib/firebase";
import { doc, getDoc, deleteDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import Link from "next/link";

export default function ListingDetailPage() {
  const { id } = useParams();
  const router = useRouter();

  const [listing, setListing] = useState<any>(null);
  const [user, setUser] = useState<any>(null);

  // Track logged-in user
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsub();
  }, []);

  // Fetch listing data
  useEffect(() => {
    const fetchListing = async () => {
      const ref = doc(db, "listings", id as string);
      const snap = await getDoc(ref);

      if (snap.exists()) {
        setListing({ id, ...snap.data() });
      }
    };

    fetchListing();
  }, [id]);

  const handleDelete = async () => {
    if (!user) {
      alert("You must be logged in to delete.");
      return;
    }

    if (user.uid !== listing.userId) {
      alert("You can only delete your own listings.");
      return;
    }

    await deleteDoc(doc(db, "listings", id as string));
    router.push("/my-listings");
  };

  if (!listing) return <p>Loading...</p>;

  return (
    <div>
      <h1>{listing.title}</h1>
      <p>${listing.price}</p>
      <p>{listing.description}</p>

      {/* Only show buttons if user owns the listing */}
      {user && user.uid === listing.userId && (
        <div>
          <Link href={`/listings/${id}/edit`}>
            <button>Edit Listing</button>
          </Link>

          <button onClick={handleDelete} style={{ marginLeft: "10px" }}>
            Delete Listing
          </button>
        </div>
      )}
    </div>
  );
}
