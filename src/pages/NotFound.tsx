import { Link } from 'react-router-dom';
import { Button } from '@/components/ui';
import { Waveform } from '@/components/viz/Waveform';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <div className="mx-auto h-16 w-64 text-red-500"><Waveform rhythm="asystole" color="currentColor" width={256} height={64} /></div>
      <h1 className="mt-4 text-2xl font-bold">No page here</h1>
      <p className="mt-1 text-muted-foreground">Check the address, or start from the learning path.</p>
      <Link to="/"><Button className="mt-4">Learning path</Button></Link>
    </div>
  );
}
