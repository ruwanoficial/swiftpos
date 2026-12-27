import {shopMetadata} from "@/components/storefront/newline/seo";
import {notFound} from 'next/navigation'
import {newlinePage} from '@/components/storefront/newline/server'
export async function generateMetadata({params}){return shopMetadata(await params,"section")}

export default async function Section({params}){
 const route=await params
 if(!['account','deals','brands','cart','wishlist','repairs','business','delivery','faq','terms','privacy','returns'].includes(route.section))notFound()
 return (await newlinePage(route,route.section))||notFound()
}