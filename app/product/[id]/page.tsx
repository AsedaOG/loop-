import { notFound } from 'next/navigation'
import { getProduct } from '@/lib/airtable'
import ProductDetail from '@/components/ProductDetail'

export default async function ProductPage({ params }: { params: { id: string } }) {
  const product = await getProduct(params.id)

  if (!product) {
    notFound()
  }

  return <ProductDetail product={product} />
}
