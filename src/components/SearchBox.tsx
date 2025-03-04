import { faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Form } from "react-router-dom";

export default function SearchBox() {
  return (
    <Form action="/recipes/search">
      <div className="relative">
        <div className="absolute inset-y-0 flex items-center pl-3">
          <FontAwesomeIcon
            className="h-5 w-5"
            icon={faMagnifyingGlass}
          />
        </div>
        <input
          name="term"
          className="pl-10 py-2 w-full border-0 shadow-none"
          placeholder="Search Recipes"
        />
      </div>
    </Form>
  );
}
