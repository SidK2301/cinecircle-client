const dateFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeZone: "UTC"
});

export function formatDate(value: string | Date) {
  return dateFormatter.format(new Date(value));
}
