import type { GetServerSideProps } from "next";
import { getSingTarget, isStorageConfigured } from "../lib/singStore";

export const getServerSideProps: GetServerSideProps = async () => {
  let destination = "https://zuerioke.ch/";
  if (!isStorageConfigured()) {
    console.error("[sing] KV_REST_API_URL / KV_REST_API_TOKEN missing — falling back to homepage");
  } else {
    try {
      const current = await getSingTarget();
      if (current?.url) destination = current.url;
    } catch (err) {
      // Fail open to the homepage so a guest never hits a 500 mid-event,
      // but leave a trace in the Vercel logs.
      console.error("[sing] Redis read failed — falling back to homepage:", err);
    }
  }
  return { redirect: { destination, permanent: false } };
};

export default function Sing() {
  return null;
}
