/* A patient is a set of initials on the color of their doctor. */
export function Face({ person, people }) {
  const { name, doctor } = people.find(({ id }) => id === person);
  return <span className={`rdv-face ${doctor}`} aria-hidden="true">{name.split(" ").map(([letter]) => letter).slice(0, 2).join("")}</span>;
}
