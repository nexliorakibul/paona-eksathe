import type { Metadata } from "next";
import { Groups } from "./groups";

export const metadata: Metadata = { title: "আমার দল" };

export default function GroupsPage() {
  return (
    <>
      <div className="intro">
        <h1>সবাই মিলে দাবি</h1>
        <p className="lead">একজন দল খুলবেন, বাকিরা লিংক থেকে যোগ দেবেন। লিংক ছাড়া কেউ দলের পাতা দেখতে পাবেন না।</p>
      </div>
      <Groups />
    </>
  );
}
