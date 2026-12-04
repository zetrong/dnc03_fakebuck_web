import { UserIcon } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";

type UserPhotoProps = {
  src: string | null;
  alt: string;
  // Rendered width, for the browser to pick a size; see next/image sizes.
  sizes: string;
  className?: string;
};

// A square profile picture that fills its width, for cards and grids.
// unoptimized: Cloudinary already serves the file, so Next doesn't proxy
// it (and needs no images.remotePatterns entry).
export function UserPhoto({ src, alt, sizes, className }: UserPhotoProps) {
  return (
    <div
      className={cn(
        "relative aspect-square overflow-hidden bg-muted",
        className,
      )}
    >
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          unoptimized
          className="object-cover"
        />
      ) : (
        <div className="flex size-full items-center justify-center text-muted-foreground">
          <UserIcon className="size-1/3" aria-hidden />
        </div>
      )}
    </div>
  );
}
