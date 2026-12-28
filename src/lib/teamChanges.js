import { useEffect, useState } from "react";
import { team } from "@/data/team";

/* Photos and texts changed from the admin page replace those shipped with the site. */
export const withChanges = ({ photos = {}, texts = {} }) =>
  team.map((member) => {
    const photo = photos[member.id];
    return { ...member, ...texts[member.id], ...(photo && { ...photo, image: photo.src }) };
  });

/* A photo that kept its background cannot join a group picture: the shipped cut-out takes its place. */
export const cutOut = (member) => {
  if (member.cut !== false) return member;
  const shipped = team.find(({ id }) => id === member.id);
  return shipped.group ? { ...shipped, ...shipped.group, cut: true } : shipped;
};

/* Width / height of the picture once loaded, or 0 when it cannot be. */
const ratioOf = (src) =>
  new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image.naturalWidth / image.naturalHeight);
    image.onerror = () => resolve(0);
    image.src = src;
  });

/* Asked once per visit. Each picture is ready before it takes its place, and any failure
   leaves the shipped one. */
let request;
async function fetchTeam() {
  const response = await fetch("/api/photos");
  const { photos, texts } = await response.json();
  const ready = await Promise.all(Object.entries(photos).map(async ([id, photo]) => {
    const ratio = await ratioOf(photo.src);
    return [id, ratio && { ...photo, frame: { ...photo.frame, ratio } }];
  }));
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
