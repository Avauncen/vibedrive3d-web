"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import dynamic from "next/dynamic";

const VibeDrive3D = dynamic(() => import("@/components/VibeDrive3D"), {
  ssr: false,
});

export default function HomePage() {
  const [playersInRoom, setPlayersInRoom] = useState(0);
  const [playersGlobal, setPlayersGlobal] = useState(0);
  const [gameMode, setGameMode] = useState<'solo' | 'public' | 'private' | null>(null);
  const [ghostMode, setGhostMode] = useState(false);

  // Button handlers
  const handleSoloDrive = () => {
    setGameMode('solo');
    console.log('Solo Drive mode activated');
    alert('Solo Drive mode activated! 🚗');
  };

  const handlePublicRoom = () => {
    setGameMode('public');
    console.log('Public Room mode activated');
    alert('Joining Public Room! 🌐');
  };

  const handlePrivateRoom = () => {
    setGameMode('private');
    console.log('Private Room mode activated');
    alert('Creating Private Room! 🔑');
  };

  const handleToggleGhost = () => {
    setGhostMode(!ghostMode);
    console.log('Ghost mode toggled:', !ghostMode);
    alert(`Ghost Mode ${!ghostMode ? 'ON' : 'OFF'} 👻`);
  };

  const handleCustomizeVehicle = () => {
    console.log('Customize Vehicle clicked');
    alert('Vehicle Customization Coming Soon! 🎨');
  };

  const handleUnlockVehicles = () => {
    console.log('Unlock Vehicles clicked');
    alert('Vehicle Store Coming Soon! 🛒');
  };

  useEffect(() => {
    const ws = new WebSocket("wss://vibedrive3d.app/ws/playercount");
    
    ws.onopen = () => {
      console.log("Connected to player count WebSocket");
    };
    
    ws.onmessage = (e) => {
      try {
        const { room, global } = JSON.parse(e.data);
        setPlayersInRoom(room);
        setPlayersGlobal(global);
      } catch (error) {
        console.error("Error parsing WebSocket message:", error);
      }
    };
    
    ws.onerror = (error) => {
      console.error("WebSocket error:", error);
    };
    
    ws.onclose = () => {
      console.log("WebSocket connection closed");
    };
    
    return () => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.close();
      }
    };
  }, []);

  return (
    <main className="p-4">
      <Card className="mb-4">
        <CardContent className="pt-6">
          <div className="grid grid-cols-2 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-green-600">{playersGlobal}</p>
              <p className="text-sm text-gray-600">🌍 Players Online</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-blue-600">{playersInRoom}</p>
              <p className="text-sm text-gray-600">🚗 Players in Room</p>
            </div>
          </div>
          {gameMode && (
            <div className="mt-4 p-2 bg-blue-100 rounded text-center">
              <p className="text-sm font-medium">
                Current Mode: <span className="capitalize">{gameMode}</span>
                {ghostMode && " (Ghost Mode)"}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <VibeDrive3D />

      <div className="mt-6 flex flex-wrap gap-4">
        <Button 
          variant="secondary" 
          onClick={handleSoloDrive}
          className={gameMode === 'solo' ? 'ring-2 ring-blue-500' : ''}
        >
          🔒 Solo Drive
        </Button>
        <Button 
          variant="secondary" 
          onClick={handlePublicRoom}
          className={gameMode === 'public' ? 'ring-2 ring-green-500' : ''}
        >
          🌐 Public Room
        </Button>
        <Button 
          variant="secondary" 
          onClick={handlePrivateRoom}
          className={gameMode === 'private' ? 'ring-2 ring-purple-500' : ''}
        >
          🔑 Private Room
        </Button>
        <Button 
          variant="outline" 
          onClick={handleToggleGhost}
          className={ghostMode ? 'ring-2 ring-gray-500 opacity-50' : ''}
        >
          👻 Toggle Ghost Mode {ghostMode ? '(ON)' : '(OFF)'}
        </Button>
        <Button variant="outline" onClick={handleCustomizeVehicle}>
          🎨 Customize Vehicle
        </Button>
        <Button variant="outline" onClick={handleUnlockVehicles}>
          🛒 Unlock Vehicles
        </Button>
      </div>

      <div className="mt-8">
        <iframe
          src="https://ads.vibedrive3d.app/ad-banner"
          title="Ad Banner"
          className="w-full h-24 border rounded"
          onError={() => console.log("Ad banner failed to load")}
          onLoad={() => console.log("Ad banner loaded successfully")}
        ></iframe>
      </div>
    </main>
  );
}
