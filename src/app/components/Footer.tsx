import { Heart, Shield, Clock, Mail, Phone, MapPin } from 'lucide-react';
import { motion } from 'motion/react';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <motion.footer 
      className="bg-gradient-to-r from-primary via-primary to-primary/95 border-t-4 border-secondary shadow-2xl mt-12"
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.2 }}
    >
      <div className="max-w-7xl mx-auto px-6 py-10">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {/* About Section */}
          <div>
            <h3 className="text-xl font-bold text-secondary mb-4 tracking-wide">About Mnemosyne</h3>
            <p className="text-secondary/80 text-sm leading-relaxed mb-4">
              Preserving the brilliance of the past for the light of the future. 
              Your trusted partner in inventory excellence.
            </p>
            <div className="flex items-center gap-2 text-secondary/70 text-sm">
              <Shield className="w-4 h-4" />
              <span>Secure & Reliable</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-xl font-bold text-secondary mb-4 tracking-wide">Quick Access</h3>
            <ul className="space-y-2 text-secondary/80 text-sm">
              <li className="hover:text-secondary transition-colors cursor-pointer">Dashboard Overview</li>
              <li className="hover:text-secondary transition-colors cursor-pointer">Raw Materials</li>
              <li className="hover:text-secondary transition-colors cursor-pointer">Finished Products</li>
              <li className="hover:text-secondary transition-colors cursor-pointer">Activity Log</li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-xl font-bold text-secondary mb-4 tracking-wide">Contact Us</h3>
            <ul className="space-y-3 text-secondary/80 text-sm">
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-secondary" />
                <span>info@mnemosyne.com</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-secondary" />
                <span>+1 (555) 123-4567</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-secondary" />
                <span>Inventory Excellence Center</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-secondary/30 mb-6"></div>

        {/* Bottom Bar */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2 text-secondary/80 text-sm">
            <Clock className="w-4 h-4" />
            <span>Real-time inventory tracking since {currentYear}</span>
          </div>

          <div className="flex items-center gap-2 text-secondary/80 text-sm">
            <span>Made with</span>
            <Heart className="w-4 h-4 text-red-400 fill-red-400 animate-pulse" />
            <span>for inventory excellence</span>
          </div>
        </div>

        {/* Copyright */}
        <div className="text-center mt-6 text-secondary/60 text-xs">
          <p>© {currentYear} Mnemosyne Inventory System. All rights reserved.</p>
          <p className="mt-1 italic">"Memory is the treasury and guardian of all things."</p>
        </div>
      </div>
    </motion.footer>
  );
}