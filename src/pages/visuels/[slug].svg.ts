import type { APIRoute } from 'astro';
import { products, getProduct } from '../../data/products';
import { bottleSvg } from '../../lib/bottle';

export const getStaticPaths = () => products.map((p) => ({ params: { slug: p.slug } }));

export const GET: APIRoute = ({ params }) =>
  new Response(bottleSvg(getProduct(params.slug!)), {
    headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' },
  });
