import Image from 'next/image'

const ImageComp = ({
  src,
  width = 40,
  height = 40,
  alt
}: {
  src: string
  width?: number
  height?: number
  alt: string
}) => {
  return <Image src={src} width={width} height={height} alt={alt} />
}

export default ImageComp
