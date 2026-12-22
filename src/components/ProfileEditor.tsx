"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { FormAlert, toFormError } from "./FormErrors";
import ProfileForm, { EMPTY_ABOUT, toAbout } from "./ProfileForm";
import { deleteProfile, saveProfile } from "@/lib/api/profile";
import type { Profile } from "@/lib/api/types";

/** The profile page: edit, save and forget the person's stats. */
export default function ProfileEditor({ profile }: { profile?: Profile }) {
  const router = useRouter();
  const [about, setAbout] = useState(profile ? toAbout(profile) : EMPTY_ABOUT);
  const [stored, setStored] = useState(Boolean(profile));
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError(undefined);
    try {
      await action();
      router.refresh();
    } catch (err) {
      setError(toFormError(err).message);
    } finally {
      setBusy(false);
    }
  };

  const save = () =>
    run(async () => {
      await saveProfile({
        sex: about.sex as Profile["sex"],
        age: Number(about.age),
        heightCm: Number(about.heightCm),
        weightKg: Number(about.weightKg),
        activity: about.activity as Profile["activity"],
        diets: profile?.diets ?? [],
      });
      setStored(true);
      setSaved(true);
    });

  const forget = () => {
    if (!window.confirm("Delete your saved height, weight, age and activity from your account?")) return;
    run(async () => {
      await deleteProfile();
      setStored(false);
      setAbout(EMPTY_ABOUT);
    });
  };

  return (
    <>
      <FormAlert message={error} />
      <ProfileForm
        value={about}
        onChange={(value) => {
          setAbout(value);
          setSaved(false);
        }}
        onSave={save}
        onForget={stored ? forget : undefined}
        busy={busy}
        saved={saved}
      />
    </>
  );
}
