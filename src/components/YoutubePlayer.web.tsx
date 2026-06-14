import React from 'react';
import { View } from 'react-native';

interface YoutubePlayerProps {
  videoId: string;
  height: number;
  play?: boolean;
  onChangeState?: (event: string) => void;
}

export default function YoutubePlayer({ videoId, height, play, onChangeState }: YoutubePlayerProps) {
  return (
    <View style={{ height, borderRadius: 12, overflow: 'hidden' }}>
      <iframe
        src={`https://www.youtube.com/embed/${videoId}?autoplay=${play ? 1 : 0}`}
        width="100%"
        height="100%"
        style={{ border: 'none' }}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </View>
  );
}
