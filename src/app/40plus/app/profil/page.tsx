// src/app/40plus/app/profil/page.tsx

"use client";

import ProfileForm from "@/components/forty/ProfileForm";
import { Alert, Heading } from "@/components/forty/ui";
import { useFortyProfile } from "@/components/forty/useFortyProfile";

export default function FortyProfilePage() {
  const { profile, setProfile, error } = useFortyProfile();

  return (
    <>
      <Heading>Mon profil 40+</Heading>
      <p className="mb-8 mt-3 max-w-2xl text-[16px] text-[#F4EAE3]/75">
        Modifiez une rubrique puis enregistrez. Ce profil est propre à SferaLuna 40+.
      </p>
      {error && <Alert>{error}</Alert>}
      {profile && <ProfileForm mode="edit" initial={profile} onDone={setProfile} />}
    </>
  );
}
