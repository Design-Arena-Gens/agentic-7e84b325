import { useState, useRef, useEffect } from 'react'
import './App.css'
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Music, List, Shuffle, Repeat } from 'lucide-react'
import { Slider } from '@/components/ui/slider'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

interface Track {
  id: number
  title: string
  artist: string
  duration: number
  cover: string
}

function App() {
  const [tracks] = useState<Track[]>([
    {
      id: 1,
      title: "Summer Vibes",
      artist: "The Sunset Band",
      duration: 245,
      cover: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&h=400&fit=crop"
    },
    {
      id: 2,
      title: "Midnight Dreams",
      artist: "Luna Eclipse",
      duration: 198,
      cover: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=400&fit=crop"
    },
    {
      id: 3,
      title: "Electric Soul",
      artist: "Neon Pulse",
      duration: 212,
      cover: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=400&h=400&fit=crop"
    },
    {
      id: 4,
      title: "Ocean Waves",
      artist: "Coastal Harmony",
      duration: 267,
      cover: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=400&h=400&fit=crop"
    },
    {
      id: 5,
      title: "Urban Nights",
      artist: "City Lights",
      duration: 189,
      cover: "https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=400&h=400&fit=crop"
    }
  ])

  const [currentTrackIndex, setCurrentTrackIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [volume, setVolume] = useState(70)
  const [isMuted, setIsMuted] = useState(false)
  const [showPlaylist, setShowPlaylist] = useState(false)
  const [isShuffled, setIsShuffled] = useState(false)
  const [repeatMode, setRepeatMode] = useState<'off' | 'all' | 'one'>('off')
  
  const progressInterval = useRef<number | null>(null)

  const currentTrack = tracks[currentTrackIndex]

  useEffect(() => {
    if (isPlaying) {
      progressInterval.current = window.setInterval(() => {
        setCurrentTime(prev => {
          const newTime = prev + 1
          if (newTime >= currentTrack.duration) {
            handleNext()
            return 0
          }
          return newTime
        })
      }, 1000)
    } else {
      if (progressInterval.current) {
        clearInterval(progressInterval.current)
      }
    }

    return () => {
      if (progressInterval.current) {
        clearInterval(progressInterval.current)
      }
    }
  }, [isPlaying, currentTrack.duration])

  const togglePlay = () => {
    setIsPlaying(!isPlaying)
  }

  const handleNext = () => {
    if (repeatMode === 'one') {
      setCurrentTime(0)
      return
    }
    
    if (isShuffled) {
      const randomIndex = Math.floor(Math.random() * tracks.length)
      setCurrentTrackIndex(randomIndex)
    } else {
      setCurrentTrackIndex((prev) => {
        if (prev === tracks.length - 1) {
          return repeatMode === 'all' ? 0 : prev
        }
        return prev + 1
      })
    }
    setCurrentTime(0)
  }

  const handlePrevious = () => {
    if (currentTime > 3) {
      setCurrentTime(0)
    } else {
      setCurrentTrackIndex((prev) => (prev === 0 ? tracks.length - 1 : prev - 1))
      setCurrentTime(0)
    }
  }

  const handleProgressChange = (value: number[]) => {
    setCurrentTime(value[0])
  }

  const handleVolumeChange = (value: number[]) => {
    setVolume(value[0])
    setIsMuted(false)
  }

  const toggleMute = () => {
    setIsMuted(!isMuted)
  }

  const toggleRepeat = () => {
    setRepeatMode(prev => {
      if (prev === 'off') return 'all'
      if (prev === 'all') return 'one'
      return 'off'
    })
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const selectTrack = (index: number) => {
    setCurrentTrackIndex(index)
    setCurrentTime(0)
    setIsPlaying(true)
    setShowPlaylist(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card className="bg-black/40 backdrop-blur-lg border-white/10 p-6 rounded-3xl shadow-2xl">
          {/* Album Art */}
          <div className="relative mb-6">
            <div className="aspect-square rounded-2xl overflow-hidden shadow-2xl">
              <img 
                src={currentTrack.cover} 
                alt={currentTrack.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.src = 'https://placehold.co/400x400/png'
                }}
              />
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-4 right-4 bg-black/50 hover:bg-black/70 text-white rounded-full"
              onClick={() => setShowPlaylist(!showPlaylist)}
            >
              <List className="w-5 h-5" />
            </Button>
          </div>

          {/* Track Info */}
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-white mb-1">{currentTrack.title}</h2>
            <p className="text-gray-300">{currentTrack.artist}</p>
          </div>

          {/* Progress Bar */}
          <div className="mb-6">
            <Slider
              value={[currentTime]}
              max={currentTrack.duration}
              step={1}
              onValueChange={handleProgressChange}
              className="mb-2"
            />
            <div className="flex justify-between text-sm text-gray-400">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(currentTrack.duration)}</span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center gap-4 mb-6">
            <Button
              variant="ghost"
              size="icon"
              className={`text-white hover:bg-white/10 ${isShuffled ? 'text-purple-400' : ''}`}
              onClick={() => setIsShuffled(!isShuffled)}
            >
              <Shuffle className="w-5 h-5" />
            </Button>
            
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/10"
              onClick={handlePrevious}
            >
              <SkipBack className="w-6 h-6" />
            </Button>

            <Button
              size="icon"
              className="w-16 h-16 rounded-full bg-white hover:bg-gray-100 text-black"
              onClick={togglePlay}
            >
              {isPlaying ? (
                <Pause className="w-8 h-8" />
              ) : (
                <Play className="w-8 h-8 ml-1" />
              )}
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/10"
              onClick={handleNext}
            >
              <SkipForward className="w-6 h-6" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className={`text-white hover:bg-white/10 ${repeatMode !== 'off' ? 'text-purple-400' : ''}`}
              onClick={toggleRepeat}
            >
              <Repeat className="w-5 h-5" />
              {repeatMode === 'one' && (
                <span className="absolute text-xs font-bold">1</span>
              )}
            </Button>
          </div>

          {/* Volume Control */}
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/10"
              onClick={toggleMute}
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="w-5 h-5" />
              ) : (
                <Volume2 className="w-5 h-5" />
              )}
            </Button>
            <Slider
              value={[isMuted ? 0 : volume]}
              max={100}
              step={1}
              onValueChange={handleVolumeChange}
              className="flex-1"
            />
          </div>
        </Card>

        {/* Playlist */}
        {showPlaylist && (
          <Card className="mt-4 bg-black/40 backdrop-blur-lg border-white/10 p-4 rounded-2xl shadow-2xl">
            <div className="flex items-center gap-2 mb-4 text-white">
              <Music className="w-5 h-5" />
              <h3 className="font-semibold">Playlist</h3>
            </div>
            <div className="space-y-2">
              {tracks.map((track, index) => (
                <button
                  key={track.id}
                  onClick={() => selectTrack(index)}
                  className={`w-full flex items-center gap-3 p-3 rounded-lg transition-colors ${
                    index === currentTrackIndex
                      ? 'bg-purple-600/50'
                      : 'bg-white/5 hover:bg-white/10'
                  }`}
                >
                  <img
                    src={track.cover}
                    alt={track.title}
                    className="w-12 h-12 rounded-lg object-cover"
                    onError={(e) => {
                      e.currentTarget.src = 'https://placehold.co/48x48/png'
                    }}
                  />
                  <div className="flex-1 text-left">
                    <p className="text-white font-medium text-sm">{track.title}</p>
                    <p className="text-gray-400 text-xs">{track.artist}</p>
                  </div>
                  <span className="text-gray-400 text-xs">{formatTime(track.duration)}</span>
                </button>
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}

export default App
