import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const cols = [
  {
    title: 'Shop',
    links: [
      { label: 'All products', to: '/shop' },
      { label: 'New arrivals', to: '/shop?sort=createdAt' },
      { label: 'Featured', to: '/shop?featured=true' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About', to: '/shop' },
      { label: 'Careers', to: '/shop' },
      { label: 'Press', to: '/shop' },
    ],
  },
  {
    title: 'Support',
    links: [
      { label: 'Help center', to: '/shop' },
      { label: 'Returns', to: '/shop' },
      { label: 'Warranty', to: '/shop' },
    ],
  },
];

export default function Footer() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 },
    },
  };

  return (
    <footer className="border-t-2 border-gray-200 bg-gradient-to-b from-white to-gray-50">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid gap-12 md:grid-cols-2 lg:grid-cols-4"
        >
          <motion.div variants={itemVariants}>
            <p className="font-display text-2xl font-bold text-gray-900">
              Shop<span className="bg-gradient-to-r from-blue-600 to-blue-400 bg-clip-text text-transparent">onix</span>
            </p>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-gray-600">
              One-stop online shopping for women's fashion — curated shoes, bags, and accessories from brands you trust.
            </p>
          </motion.div>
          {cols.map((c) => (
            <motion.div key={c.title} variants={itemVariants}>
              <h3 className="text-sm font-bold uppercase tracking-wider text-gray-900">{c.title}</h3>
              <ul className="mt-4 space-y-3">
                {c.links.map((l) => (
                  <li key={l.label}>
                    <motion.div whileHover={{ x: 4 }} transition={{ duration: 0.2 }}>
                      <Link to={l.to} className="text-sm text-gray-600 transition hover:text-blue-600 hover:font-semibold">
                        {l.label}
                      </Link>
                    </motion.div>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </motion.div>
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          viewport={{ once: true }}
          className="mt-16 flex flex-col items-center justify-between gap-4 border-t-2 border-gray-200 pt-8 sm:flex-row"
        >
          <p className="text-xs text-gray-500">© {new Date().getFullYear()} Shoponix. Demo storefront.</p>
          <div className="flex gap-6 text-xs text-gray-500 font-medium">
            <motion.a href="#privacy" whileHover={{ color: '#ee5a52' }} className="transition">
              Privacy
            </motion.a>
            <motion.a href="#terms" whileHover={{ color: '#ee5a52' }} className="transition">
              Terms
            </motion.a>
            <motion.a href="#cookies" whileHover={{ color: '#ee5a52' }} className="transition">
              Cookies
            </motion.a>
          </div>
        </motion.div>
      </div>
    </footer>
  );
}
