import Form from "next/form";
import { SearchButton } from "./SearchButton";
import styles from "./movies.module.css";

export function SearchForm({ criteria = "" }: { criteria?: string }) {
  return (
    <Form action="/search" className={styles.searchForm} role="search">
      <div className={styles.searchField}>
        <label htmlFor="criteria">Movie title</label>
        {/* key resets the field when the URL's criteria changes */}
        <input key={criteria} id="criteria" name="criteria" type="search" defaultValue={criteria}
          placeholder="Search for a movie, e.g. The Matrix" maxLength={100} required />
      </div>
      <SearchButton />
    </Form>
  );
}
