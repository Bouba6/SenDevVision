import { useEffect, useState } from "react";
import { team } from "@/data/team";

/* Photos and texts changed from the admin page replace those shipped with the site. */
export const withChanges = ({ photos = {}, texts = {} }) =>
  team.map((member) => {
    const photo = photos[member.id];
    return { ...member, ...texts[member.id], ...(photo && { ...photo, image: photo.src }) };
  });

/* A photo that kept its background cannot join a group picture: the shipped cut-out takes its place. */
export const cutOut = (member) => (member.cut === false ? team.find(({ id }) => id === member.id) : member);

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
  const { photos, texts } = await response.json();
  const ready = await Promise.all(Object.entries(photos).map(async ([id, photo]) => [id, (await loads(photo.src)) && photo]));
  return withChanges({ photos: Object.fromEntries(ready), texts });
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
