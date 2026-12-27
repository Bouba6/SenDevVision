import { useEffect, useState } from "react";
import { team } from "@/data/team";

/* Photos changed from the admin page replace those shipped with the site. */
export const withPhotos = (photos) => team.map((member) => (photos[member.id] ? { ...member, ...photos[member.id], image: photos[member.id].src } : member));

const loads = (src) =>
  new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(true);
    image.onerror = () => resolve(false);
    image.src = src;
  });

/* Asked once per visit. Each picture is ready before it takes its place, and any failure
   leaves the shipped one. */
let request;
async function fetchTeam() {
  const response = await fetch("/api/photos");
  const { photos } = await response.json();
  const ready = await Promise.all(Object.entries(photos).map(async ([id, photo]) => [id, (await loads(photo.src)) && photo]));
  return withPhotos(Object.fromEntries(ready));
}

export const forgetTeam = () => { request = undefined; };

export function useTeam() {
  const [members, setMembers] = useState(team);
  useEffect(() => {
    let active = true;
    request ??= fetchTeam().catch(() => team);
    request.then((loaded) => active && setMembers(loaded));
    return () => { active = false; };
  }, []);
  return members;
}
