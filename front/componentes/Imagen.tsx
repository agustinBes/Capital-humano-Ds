import Image from 'next/image'
export interface MyImageProps {
  width: number;
  height: number;
  src: string;
  alt: string;
  styles?: React.CSSProperties;
}

export default function MyImage({ width, height, src, alt, styles }: MyImageProps) {
  return (
    <Image
      src={src}
      width={width}
      height={height}
      alt={alt}
      style={styles}
    />
  )
}
     