import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import io, { Socket } from 'socket.io-client';
import { useAuthStore } from '../../store/useAuthStore.js';
import { api } from '../../lib/api.js';
import { Button } from '../../components/ui/Button.js';
import { Badge } from '../../components/ui/Badge.js';
import { Card } from '../../components/ui/Card.js';
import {
  Mic,
  MicOff,
  Video as VideoIcon,
  VideoOff,
  Monitor,
  Hand,
  PhoneOff,
  MessageSquare,
  Users,
  Send,
  Loader2,
  AlertCircle,
  Radio,
} from 'lucide-react';

interface ChatMsg {
  senderName: string;
  message: string;
  time: string;
}

export const LiveClassRoomPage: React.FC = () => {
  const { roomId } = useParams<{ roomId: string }>();
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Audio / Video Controls
  const [isAudioMuted, setIsAudioMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [handRaised, setHandRaised] = useState(false);
  const [activeTab, setActiveTab] = useState<'chat' | 'participants'>('chat');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Participants & Chat
  const [participants, setParticipants] = useState<any[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMsg[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [raisedHandAlert, setRaisedHandAlert] = useState<string | null>(null);

  // Stream Refs
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!roomId) return;

    // Fetch session details
    api
      .get(`/live/${roomId}`)
      .then((res) => {
        setSession(res.session);
      })
      .catch(() => {
        // Fallback or demo session info
        setSession({
          title: 'Live Workshop & Peer Mentorship',
          instructorId: { name: 'Faculty Instructor' },
          status: 'live',
        });
      })
      .finally(() => setLoading(false));

    // Initialize Camera & Microphone Stream
    navigator.mediaDevices
      ?.getUserMedia({ video: true, audio: true })
      .then((stream) => {
        localStreamRef.current = stream;
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
      })
      .catch((err) => {
        console.warn('Camera/mic access unavailable:', err);
      });

    // Initialize Socket.io Connection
    const socket = io('/', { path: '/socket.io' });
    socketRef.current = socket;

    socket.emit('join_live_room', { roomId });

    socket.on('peer_joined', (peer: any) => {
      setParticipants((prev) => [...prev.filter((p) => p.socketId !== peer.socketId), peer]);
    });

    socket.on('peer_left', ({ socketId }: { socketId: string }) => {
      setParticipants((prev) => prev.filter((p) => p.socketId !== socketId));
    });

    socket.on('hand_raised', ({ name }: { name: string }) => {
      setRaisedHandAlert(`${name} raised their hand!`);
      setTimeout(() => setRaisedHandAlert(null), 4000);
    });

    socket.on('new_message', (msg: any) => {
      setChatMessages((prev) => [
        ...prev,
        {
          senderName: msg.senderName,
          message: msg.message,
          time: new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    });

    return () => {
      localStreamRef.current?.getTracks().forEach((track) => track.stop());
      socket.disconnect();
    };
  }, [roomId]);

  const toggleAudio = () => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsAudioMuted(!audioTrack.enabled);
      }
    }
  };

  const toggleVideo = () => {
    if (localStreamRef.current) {
      const videoTrack = localStreamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoOff(!videoTrack.enabled);
      }
    }
  };

  const toggleScreenShare = async () => {
    if (!isScreenSharing) {
      try {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = screenStream;
        }
        setIsScreenSharing(true);
        screenStream.getVideoTracks()[0].onended = () => {
          if (localVideoRef.current && localStreamRef.current) {
            localVideoRef.current.srcObject = localStreamRef.current;
          }
          setIsScreenSharing(false);
        };
      } catch {
        // user cancelled
      }
    } else {
      if (localVideoRef.current && localStreamRef.current) {
        localVideoRef.current.srcObject = localStreamRef.current;
      }
      setIsScreenSharing(false);
    }
  };

  const handleRaiseHand = () => {
    if (socketRef.current && roomId) {
      socketRef.current.emit('raise_hand', { roomId });
      setHandRaised(!handRaised);
    }
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !socketRef.current || !roomId) return;

    socketRef.current.emit('send_message', {
      roomId,
      message: chatInput.trim(),
    });

    setChatInput('');
  };

  const handleLeaveClass = () => {
    navigate('/courses');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-canvas-dark text-ink-dark flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <span className="text-xs text-muted-dark">Connecting to live WebRTC classroom session...</span>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col bg-[#121413] text-[#F3F1EC] select-none">
      {/* 1. Classroom Top Bar */}
      <div className="h-14 px-6 border-b border-[#2A2F2C] flex items-center justify-between shrink-0 bg-[#1A1D1B]">
        <div className="flex items-center gap-3">
          <Badge variant="danger" size="sm" className="gap-1 animate-pulse">
            <Radio className="w-3.5 h-3.5" />
            <span>LIVE SESSION</span>
          </Badge>
          <span className="text-xs text-muted-dark font-mono font-medium truncate max-w-sm">
            {session?.title || 'Interactive Workshop'}
          </span>
        </div>

        <div className="flex items-center gap-4 text-xs">
          {raisedHandAlert && (
            <div className="px-3 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded flex items-center gap-1.5 animate-bounce">
              <Hand className="w-3.5 h-3.5" />
              <span>{raisedHandAlert}</span>
            </div>
          )}
          <span className="text-muted-dark">
            Faculty: <strong>{session?.instructorId?.name || 'Prof. Vikram Sharma'}</strong>
          </span>
        </div>
      </div>

      {/* 2. Main Stage & Live Sidebar */}
      <div className="flex-1 flex overflow-hidden">
        {/* Stage Video Grid */}
        <div className="flex-1 p-6 flex flex-col justify-between items-center relative overflow-hidden bg-black/40">
          <div className="w-full h-full max-w-5xl flex items-center justify-center">
            {/* Main Stage Video Tile (Local Camera or Screen Share) */}
            <div className="w-full h-full max-h-[75vh] aspect-video bg-[#1A1D1B] rounded-xl overflow-hidden border border-[#2A2F2C] relative shadow-2xl flex items-center justify-center">
              <video
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                className={`w-full h-full object-cover ${isVideoOff ? 'hidden' : ''}`}
              />

              {isVideoOff && (
                <div className="flex flex-col items-center gap-3 text-muted-dark">
                  <div className="w-20 h-20 rounded-full bg-primary/20 text-primary flex items-center justify-center font-serif text-3xl font-bold">
                    {user?.name?.charAt(0) || 'U'}
                  </div>
                  <span className="text-xs font-semibold">{user?.name} (Camera Off)</span>
                </div>
              )}

              {/* Status Pill Badge inside Video Tile */}
              <div className="absolute bottom-4 left-4 flex items-center gap-2 bg-black/60 backdrop-blur-md px-3 py-1 rounded-md text-xs border border-white/10">
                <span>{user?.name || 'You'}</span>
                {isAudioMuted ? (
                  <MicOff className="w-3.5 h-3.5 text-danger" />
                ) : (
                  <Mic className="w-3.5 h-3.5 text-success" />
                )}
                {handRaised && <Hand className="w-3.5 h-3.5 text-accent" />}
              </div>
            </div>
          </div>

          {/* Floating Controls Dock */}
          <div className="flex items-center gap-3 bg-[#1A1D1B] border border-[#2A2F2C] p-2.5 rounded-full shadow-2xl z-20">
            <button
              onClick={toggleAudio}
              className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors ${
                isAudioMuted ? 'bg-danger text-white' : 'bg-white/10 text-white hover:bg-white/20'
              }`}
              title={isAudioMuted ? 'Unmute Mic' : 'Mute Mic'}
            >
              {isAudioMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>

            <button
              onClick={toggleVideo}
              className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors ${
                isVideoOff ? 'bg-danger text-white' : 'bg-white/10 text-white hover:bg-white/20'
              }`}
              title={isVideoOff ? 'Start Camera' : 'Stop Camera'}
            >
              {isVideoOff ? <VideoOff className="w-5 h-5" /> : <VideoIcon className="w-5 h-5" />}
            </button>

            <button
              onClick={toggleScreenShare}
              className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors ${
                isScreenSharing ? 'bg-primary text-white' : 'bg-white/10 text-white hover:bg-white/20'
              }`}
              title="Share Screen"
            >
              <Monitor className="w-5 h-5" />
            </button>

            <button
              onClick={handleRaiseHand}
              className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors ${
                handRaised ? 'bg-accent text-black font-bold' : 'bg-white/10 text-white hover:bg-white/20'
              }`}
              title="Raise Hand"
            >
              <Hand className="w-5 h-5" />
            </button>

            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors ${
                isSidebarOpen ? 'bg-primary/30 text-primary' : 'bg-white/10 text-white hover:bg-white/20'
              }`}
              title="Toggle In-Class Chat"
            >
              <MessageSquare className="w-5 h-5" />
            </button>

            <button
              onClick={handleLeaveClass}
              className="w-11 h-11 rounded-full bg-danger text-white flex items-center justify-center hover:bg-danger/80 transition-colors"
              title="Leave Classroom"
            >
              <PhoneOff className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Collapsible Classroom Sidebar */}
        {isSidebarOpen && (
          <div className="w-80 border-l border-[#2A2F2C] bg-[#1A1D1B] flex flex-col justify-between shrink-0">
            <div>
              {/* Sidebar Tabs */}
              <div className="flex border-b border-[#2A2F2C] text-xs font-semibold uppercase tracking-wider">
                <button
                  onClick={() => setActiveTab('chat')}
                  className={`flex-1 py-3 text-center transition-colors border-b-2 -mb-px ${
                    activeTab === 'chat'
                      ? 'border-primary text-primary font-bold'
                      : 'border-transparent text-muted-dark hover:text-white'
                  }`}
                >
                  Live Chat
                </button>
                <button
                  onClick={() => setActiveTab('participants')}
                  className={`flex-1 py-3 text-center transition-colors border-b-2 -mb-px ${
                    activeTab === 'participants'
                      ? 'border-primary text-primary font-bold'
                      : 'border-transparent text-muted-dark hover:text-white'
                  }`}
                >
                  People ({participants.length + 1})
                </button>
              </div>

              {/* Chat Stream View */}
              {activeTab === 'chat' && (
                <div className="p-4 space-y-3 h-[calc(100vh-16rem)] overflow-y-auto text-xs">
                  {chatMessages.length === 0 ? (
                    <p className="text-muted-dark text-center py-8">
                      Class chat is open. Ask questions or share relevant code snippets.
                    </p>
                  ) : (
                    chatMessages.map((msg, idx) => (
                      <div key={idx} className="space-y-0.5">
                        <div className="flex items-baseline justify-between text-[11px]">
                          <span className="font-semibold text-primary">{msg.senderName}</span>
                          <span className="text-muted-dark font-mono text-[10px]">{msg.time}</span>
                        </div>
                        <p className="text-white/90 leading-relaxed bg-[#121413] p-2 rounded border border-[#2A2F2C]">
                          {msg.message}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* Participants View */}
              {activeTab === 'participants' && (
                <div className="p-4 space-y-2 h-[calc(100vh-16rem)] overflow-y-auto text-xs">
                  <div className="p-2.5 rounded bg-[#121413] border border-[#2A2F2C] flex items-center justify-between">
                    <span>{user?.name || 'You'} (You)</span>
                    <Badge variant="primary" size="sm">
                      Active
                    </Badge>
                  </div>
                  {participants.map((p, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded bg-[#121413] border border-[#2A2F2C] flex items-center justify-between"
                    >
                      <span>{p.name}</span>
                      <span className="text-muted-dark text-[11px] capitalize">{p.role}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* In-Class Chat Input Footer */}
            {activeTab === 'chat' && (
              <form onSubmit={handleSendChat} className="p-3 border-t border-[#2A2F2C] flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Send message to class..."
                  className="flex-1 h-9 px-3 text-xs bg-[#121413] border border-[#2A2F2C] rounded-md text-white focus:outline-none focus:ring-1 focus:ring-primary"
                />
                <Button type="submit" size="sm" variant="primary">
                  <Send className="w-3.5 h-3.5" />
                </Button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
