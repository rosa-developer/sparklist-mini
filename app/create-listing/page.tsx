"use client";

import { useState, useEffect } from "react";
import { db, auth } from "@/lib/firebase";
import { collection, addDoc, Timestamp } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { storage } from "@/lib/firebase";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

export default function CreateListingPage() {
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [user, setUser] = useState<any>(null);
  const [file, setFile] = useState<File | null>(null);

  // Track logged-in user
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsub();
  }, []);

  const handleSubmit = async () => {
    if (!user) {
      alert("You must be logged in to create a listing.");
      return;
    }

    let imageUrl = "";

    if (file) {
      const storageRef = ref(storage, `images/${user.uid}/${file.name}`);
      await uploadBytes(storageRef, file);
      imageUrl = await getDownloadURL(storageRef);
    }

    try {
      await addDoc(collection(db, "listings"), {
        title,
        price: parseFloat(price),
        description,
        createdAt: Timestamp.now(),
        userId: user.uid, // ← link listing to user
        imageUrl: imageUrl || null,
      });

      alert("Listing created!");

      setTitle("");
      setPrice("");
      setDescription("");
    } catch (error: any) {
      alert("Error creating listing: " + error.message);
    }
  };

  if (!user) {
    return <p>You must be logged in to create a listing.</p>;
  }

  return (
    <div>
      <h1>Create a Listing</h1>

      <input
        type="text"
        placeholder="Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

      <input
        type="number"
        placeholder="Price"
        value={price}
        onChange={(e) => setPrice(e.target.value)}
      />

      <textarea
        placeholder="Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />

      <input
        type="file"
        accept="image/*"
        onChange={(e) => setFile(e.target.files?.[0] || null)}
      />

      <button onClick={handleSubmit}>Submit</button>
    </div>
  );
}
