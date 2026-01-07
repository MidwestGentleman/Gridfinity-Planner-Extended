import { useAtom } from 'jotai';
import { layoutViewModeAtom, layoutShowBaseAtom } from '@/lib/layout-state-separate';
import { Button } from '@/components/ui/button';
import { RefreshCcwDot, ArrowDown, ArrowUpCircle, SquareMinus, SquarePlus } from 'lucide-react';

export default function CameraOverlay() {
  const [viewMode, setViewMode] = useAtom(layoutViewModeAtom);
  const [showBase, setShowBase] = useAtom(layoutShowBaseAtom);

  return (
    <div className="absolute right-4 top-4 z-20 flex items-center gap-2 rounded-md bg-slate-200/90 px-3 py-2 shadow">
      <span className="text-sm text-slate-700">Camera</span>
      <Button size="sm" variant="secondary" onClick={() => setViewMode('3d')}>
        <RefreshCcwDot className="h-4 w-4 mr-1" /> Reset
      </Button>
      <Button size="sm" variant="secondary" onClick={() => setViewMode('top')}>
        <ArrowDown className="h-4 w-4 mr-1" /> Top
      </Button>
      <Button size="sm" variant="secondary" onClick={() => setViewMode('front')}>
        <ArrowUpCircle className="h-4 w-4 mr-1" /> Front
      </Button>
      <Button
        size="sm"
        variant="secondary"
        onClick={() => setShowBase(!showBase)}
        title="Toggle base visibility"
      >
        {showBase ? <SquareMinus className="h-4 w-4 mr-1" /> : <SquarePlus className="h-4 w-4 mr-1" />}
        Base
      </Button>
    </div>
  );
}

