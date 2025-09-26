import React from 'react';
import { formatDistanceToNow } from 'date-fns';
import { CheckCircleIcon, MapIcon, CalendarIcon, InboxArrowDownIcon } from '@heroicons/react/24/outline';

const typeIconMap = {
  approval: CheckCircleIcon,
  asset: MapIcon,
  event: CalendarIcon,
  submission: InboxArrowDownIcon,
};

const badgeColor = (type) => {
  switch (type) {
    case 'approval':
      return 'bg-success-500/10 text-success-300 border-success-500/30';
    case 'asset':
      return 'bg-primary-500/10 text-primary-300 border-primary-500/30';
    case 'event':
      return 'bg-warning-500/10 text-warning-300 border-warning-500/30';
    case 'submission':
      return 'bg-dark-700 text-dark-200 border-dark-600';
    default:
      return 'bg-dark-700 text-dark-200 border-dark-600';
  }
};

const ActivitiesList = ({ activities = [] }) => {
  return (
    <div className="bg-dark-800 rounded-lg border border-dark-700 overflow-hidden">
      <div className="px-5 py-3 border-b border-dark-700 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white">Recent Activities</h3>
        <span className="text-xs text-dark-400">Last {activities.length} updates</span>
      </div>
      <ul className="divide-y divide-dark-700">
        {activities.map((act) => {
          const Icon = typeIconMap[act.type] || CalendarIcon;
          const timeAgo = formatDistanceToNow(new Date(act.timestamp), { addSuffix: true });
          return (
            <li key={act.id} className="px-5 py-4 flex items-start gap-3 hover:bg-dark-750">
              <div className="mt-0.5">
                <Icon className="h-5 w-5 text-dark-300" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm font-medium text-white">{act.title}</p>
                  <span className={`text-[10px] px-2 py-0.5 border rounded ${badgeColor(act.type)}`}>{act.type}</span>
                </div>
                <p className="text-sm text-dark-300 mt-1">{act.details}</p>
                <p className="text-xs text-dark-500 mt-1">{timeAgo}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default ActivitiesList;
