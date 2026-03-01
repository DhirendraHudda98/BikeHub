import React from 'react';
import { Facebook, Twitter, Linkedin, Link2, Mail, MessageCircle, Check } from 'lucide-react';
import { useState } from 'react';

export default function SocialShare({ url, title, image, price }) {
  const [copied, setCopied] = useState(false);

  const shareUrl = url || window.location.href;
  const shareTitle = title || document.title;
  const shareText = `Check out ${shareTitle} - ₹${price?.toLocaleString('en-IN')} at BikeHub!`;

  const shareLinks = [
    {
      name: 'Facebook',
      icon: Facebook,
      color: 'bg-blue-600 hover:bg-blue-700',
      url: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
    },
    {
      name: 'Twitter',
      icon: Twitter,
      color: 'bg-sky-500 hover:bg-sky-600',
      url: `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`,
    },
    {
      name: 'LinkedIn',
      icon: Linkedin,
      color: 'bg-blue-700 hover:bg-blue-800',
      url: `https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(shareUrl)}&title=${encodeURIComponent(shareTitle)}`,
    },
    {
      name: 'WhatsApp',
      icon: MessageCircle,
      color: 'bg-green-500 hover:bg-green-600',
      url: `https://wa.me/?text=${encodeURIComponent(shareText + ' ' + shareUrl)}`,
    },
    {
      name: 'Email',
      icon: Mail,
      color: 'bg-slate-600 hover:bg-slate-700',
      url: `mailto:?subject=${encodeURIComponent(shareTitle)}&body=${encodeURIComponent(shareText + '\n\n' + shareUrl)}`,
    },
  ];

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleShare = (link) => {
    window.open(link.url, '_blank', 'width=600,height=400');
  };

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Share this bike:</p>
      
      <div className="flex flex-wrap gap-2">
        {shareLinks.map((link) => (
          <button
            key={link.name}
            onClick={() => handleShare(link)}
            className={`${link.color} text-white p-2 rounded-full transition-transform hover:scale-110`}
            title={`Share on ${link.name}`}
          >
            <link.icon className="w-4 h-4" />
          </button>
        ))}

        <button
          onClick={copyLink}
          className={`${
            copied 
              ? 'bg-green-500 hover:bg-green-600' 
              : 'bg-slate-400 hover:bg-slate-500'
          } text-white p-2 rounded-full transition-all`}
          title="Copy link"
        >
          {copied ? <Check className="w-4 h-4" /> : <Link2 className="w-4 h-4" />}
        </button>
      </div>

      {/* Native Share API for mobile */}
      {navigator.share && (
        <button
          onClick={() => {
            navigator.share({
              title: shareTitle,
              text: shareText,
              url: shareUrl,
            });
          }}
          className="w-full py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 flex items-center justify-center gap-2 mt-2"
        >
          <Link2 className="w-4 h-4" /> Share
        </button>
      )}
    </div>
  );
}

// Compact inline version
export function SocialShareInline({ url, title }) {
  const shareUrl = url || window.location.href;
  
  return (
    <div className="flex items-center gap-1">
      <span className="text-xs text-slate-500 dark:text-slate-400 mr-1">Share:</span>
      {[
        { Icon: Facebook, url: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`, color: 'text-blue-600' },
        { Icon: Twitter, url: `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}`, color: 'text-sky-500' },
        { Icon: MessageCircle, url: `https://wa.me/?text=${encodeURIComponent(title + ' ' + shareUrl)}`, color: 'text-green-500' },
      ].map(({ Icon, url, color }, idx) => (
        <button
          key={idx}
          onClick={() => window.open(url, '_blank', 'width=600,height=400')}
          className={`${color} hover:opacity-75 p-1`}
        >
          <Icon className="w-4 h-4" />
        </button>
      ))}
    </div>
  );
}
