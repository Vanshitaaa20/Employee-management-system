import { useEffect, useState } from 'react';
import { orgApi } from '../api/endpoints';
import type { OrgTreeNode } from '../types';
import { ChevronDown, ChevronRight, User } from 'lucide-react';

function TreeNode({ node }: { node: OrgTreeNode }) {
  const [open, setOpen] = useState(true);
  const hasChildren = node.children && node.children.length > 0;

  return (
    <div className="ml-2">
      <div className="flex items-center gap-2 py-1.5">
        {hasChildren ? (
          <button onClick={() => setOpen((o) => !o)} className="text-gray-400 hover:text-gray-600">
            {open ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </button>
        ) : (
          <span className="w-4" />
        )}
        <div className="flex items-center gap-2 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-lg px-3 py-1.5 text-sm">
          <User size={14} className="text-primary-600" />
          <span className="font-medium">{node.name}</span>
          <span className="text-gray-400">({node.employeeId})</span>
          <span className="text-gray-400">·</span>
          <span className="text-gray-500 dark:text-gray-400">{node.designation}</span>
          <span
            className={`ml-1 px-1.5 py-0.5 rounded-full text-xs ${
              node.status === 'active'
                ? 'bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400'
                : 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400'
            }`}
          >
            {node.status}
          </span>
        </div>
      </div>
      {open && hasChildren && (
        <div className="ml-4 border-l border-gray-200 dark:border-gray-700 pl-2">
          {node.children.map((child) => (
            <TreeNode key={child._id} node={child} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function Organization() {
  const [tree, setTree] = useState<OrgTreeNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    orgApi
      .getTree()
      .then((res) => setTree(res.data.data))
      .catch(() => setError('Failed to load organization tree'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold">Organizational Hierarchy</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Reporting structure across the organization
        </p>
      </div>

      <div className="bg-gray-50 dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-700 p-4">
        {loading ? (
          <p className="text-gray-500">Loading...</p>
        ) : error ? (
          <p className="text-red-500">{error}</p>
        ) : tree.length === 0 ? (
          <p className="text-gray-400 text-sm">No organization data available.</p>
        ) : (
          tree.map((root) => <TreeNode key={root._id} node={root} />)
        )}
      </div>
    </div>
  );
}
