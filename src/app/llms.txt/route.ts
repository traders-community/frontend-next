import { siteConfig } from "@/config/seo.config";
import { blogService, productService } from "@/services";

export const revalidate = 3600; // Refresh hourly

export async function GET() {
  const lines: string[] = [
    `# ${siteConfig.name}`,
    "",
    `> ${siteConfig.description}`,
    "",
    "Trader's Community is an independent financial education platform offering structured learning resources, Nifty 500 quarterly company-learning articles, derivatives (F&O) education, and global market explainers. Not registered with SEBI; educational content only.",
    "",
    "## Core Pages",
    `- [Home](${siteConfig.url}/): Latest articles, market breakdowns, and updates.`,
    `- [About Us](${siteConfig.url}/about): Platform mission, team overview, and FAQs.`,
    `- [Courses & Learning Products](${siteConfig.url}/courses): Structured learning programs and resources.`,
    `- [Futures & Options (F&O)](${siteConfig.url}/fno): Derivatives education and concepts.`,
    `- [Forex](${siteConfig.url}/forex): Currency markets, exchange rates, and risk education.`,
    `- [Explore](${siteConfig.url}/explore): Directory of learning offerings.`,
    "",
    "## Contact",
    `- Email: ${siteConfig.email}`,
    `- Sitemap: ${siteConfig.url}/sitemap.xml`,
    "",
  ];

  try {
    const [productsRes, blogsRes] = await Promise.all([
      productService.getPublicProducts(),
      blogService.getBlogs({ page: 1, limit: 20, revalidate: 3600 }),
    ]);

    const products = (productsRes?.data?.products || []).filter((p) => p.isActive !== false);
    if (products.length > 0) {
      lines.push("## Learning Products");
      for (const product of products) {
        const slug = product.slug || product._id;
        lines.push(`- [${product.title}](${siteConfig.url}/product/${slug})`);
      }
      lines.push("");
    }

    const blogs = (blogsRes?.data?.blogs || []).filter((b) => b.isPublished !== false);
    if (blogs.length > 0) {
      lines.push("## Recent Articles");
      for (const blog of blogs) {
        const slug = blog.slug || blog._id;
        const summary = blog.subTitle ? `: ${blog.subTitle}` : "";
        lines.push(`- [${blog.title}](${siteConfig.url}/blog/${slug})${summary}`);
      }
      lines.push("");
    }
  } catch {
    // Graceful fallback if backend is unreachable during build/revalidation
  }

  return new Response(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
