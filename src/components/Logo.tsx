import Image from "next/image";

/** ÖSKG:s logotyp, med vit text i mörkt läge. */
export default function Logo({ height = 32 }: { height?: number }) {
  const width = Math.round((390 / 120) * height);
  return (
    <>
      <Image
        src="/brand/oskg-logo.png"
        alt="ÖSKG Tjörnedala konsthall"
        width={width}
        height={height}
        unoptimized
        loading="eager"
        className="dark:hidden"
      />
      <Image
        src="/brand/oskg-logo-dark.png"
        alt="ÖSKG Tjörnedala konsthall"
        width={width}
        height={height}
        unoptimized
        loading="eager"
        className="hidden dark:block"
      />
    </>
  );
}
