import Image from "next/image";
import kitchen from "public/kitchen.jpg";
export default function Home() {
  return (
    <div className="">
      <div className="mt-10 ml-10 sm:mt-50">
        <div className="absolute -z-10 inset-0">
          <Image src={kitchen} alt="kitchen" />
        </div>
        <h1 className="text-6xl">Culinary Code</h1>
        <p className="sm: mt-10">
          Welcome to your cook book. <br /> Now start cooking
        </p>
      </div>
    </div>
  );
}
