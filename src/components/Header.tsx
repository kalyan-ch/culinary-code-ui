import { faPepperHot } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Link } from "react-router-dom";
import NavigationMenu from "./NavigationMenu";

export default function Header() {
  return (
    <div className="flex items-center justify-between px-2 border-b h-14">
      <div className="flex items-center space-x-2 text-2xl">
        <Link className="font-bold" to="/">
          <FontAwesomeIcon className="text-red-700" icon={faPepperHot} />{" "}
          CulinaryCode
        </Link>
      </div>
      <div>
        <NavigationMenu />
      </div>
    </div>
  );
}
