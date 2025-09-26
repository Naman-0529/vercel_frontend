import React, { useEffect, useState } from 'react';
import newsData from '../data/news.json';
import { api } from '../api/client';

const NewsPanel = () => {
  const [items, setItems] = useState(newsData.news);

  useEffect(() => {
    let active = true;
    if (api.isConfigured) {
      api.getNews().then((arr) => {
        if (!active) return;
        // Map backend fields to frontend shape if needed
        const mapped = arr.map(n => ({
          id: n._id || n.id,
          title: n.title,
          source: n.source,
          date: n.date || n.createdAt,
          link: n.link,
          summary: n.summary,
        }));
        setItems(mapped);
      }).catch(() => {});
    }
    return () => { active = false; };
  }, []);

  return (
    <div className="bg-dark-800 rounded-lg border border-dark-700 overflow-hidden h-full">
      <div className="px-4 py-3 border-b border-dark-700">
        <div className="text-white font-semibold">FRA News & Announcements</div>
      </div>
      <div className="divide-y divide-dark-700 max-h-[70vh] overflow-auto">
        {items.map(item => (
          <a key={item.id} href={item.link} target="_blank" rel="noreferrer" className="block px-4 py-3 hover:bg-dark-750">
            <div className="text-sm text-white">{item.title}</div>
            <div className="text-[11px] text-dark-400 mt-0.5">{item.source} • {item.date}</div>
            <div className="text-xs text-dark-300 mt-1">{item.summary}</div>
          </a>
        ))}
      </div>
    </div>
  );
};

export default NewsPanel;
