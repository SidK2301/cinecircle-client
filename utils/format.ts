const dateFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeZone: "UTC"
});

export function formatDate(value: string | Date) {
  return dateFormatter.format(new Date(value));
}

export function formatRating(value: number) {
  return `${value.toFixed(1)} / 10`;
}

export function formatCount(value: number, singular: string, plural = `${singular}s`) {
  return `${value} ${value === 1 ? singular : plural}`;
}
