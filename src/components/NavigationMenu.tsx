import {
  faMagnifyingGlass,
  faSquarePlus,
  faUser,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Link } from "react-router-dom";

export default function NavigationMenu() {
  const menuItems = [
    {
      id: 1,
      label: "Search",
      icon: faMagnifyingGlass,
      path: "/recipes/search",
    },
    {
      id: 2,
      label: "Add Recipe",
      icon: faSquarePlus,
      path: "/recipes/create",
    },
    {
      id: 3,
      label: "Sign Up",
      icon: faUser,
      path: "/signUp",
    },
  ];

  const renderedMenu = menuItems.map((menuItem) => {
    return (
      <li className="p-2 text-red-700">
        <Link to={menuItem.path} key={menuItem.id}>
          <FontAwesomeIcon icon={menuItem.icon} /> {menuItem.label}
        </Link>
      </li>
    );
  });

  return (
    <div>
      <ul className="flex flex-col md:flex-row items-center">{renderedMenu}</ul>
    </div>
  );
}
