import React, { useState, useRef } from "react";
import { View, Pressable, Modal, StyleSheet } from "react-native";
import { Video, ResizeMode } from "expo-av";
import { X } from "lucide-react-native";

interface WelcomeVideoProps {
  videoUri: string;
  autoPlay?: boolean;
}

export const WelcomeVideo = ({ videoUri, autoPlay = false }: WelcomeVideoProps) => {
  const [isModalVisible, setIsModalVisible] = useState(autoPlay);
  const [status, setStatus] = useState({});
  const videoRef = useRef<Video>(null);

  const handleClose = () => {
    setIsModalVisible(false);
    if (videoRef.current) {
      videoRef.current.pauseAsync();
    }
  };

  return (
    <>
      <Modal
        visible={isModalVisible}
        transparent
        animationType="fade"
        onRequestClose={handleClose}
      >
        <View style={styles.modalContainer}>
          <View style={styles.videoContainer}>
            {/* Close Button */}
            <Pressable
              onPress={handleClose}
              style={styles.closeButton}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <View style={styles.closeButtonInner}>
                <X size={24} color="#fff" />
              </View>
            </Pressable>

            {/* Video Player */}
            <Video
              ref={videoRef}
              source={{ uri: videoUri }}
              style={styles.video}
              useNativeControls
              resizeMode={ResizeMode.CONTAIN}
              shouldPlay={isModalVisible}
              onPlaybackStatusUpdate={setStatus}
              onError={(error) => {
                console.error("Video playback error:", error);
              }}
            />
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.95)",
    justifyContent: "center",
    alignItems: "center",
  },
  videoContainer: {
    width: "90%",
    aspectRatio: 16 / 9,
    borderRadius: 16,
    overflow: "hidden",
    position: "relative",
  },
  video: {
    width: "100%",
    height: "100%",
  },
  closeButton: {
    position: "absolute",
    top: 16,
    right: 16,
    zIndex: 10,
  },
  closeButtonInner: {
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    borderRadius: 20,
    padding: 8,
  },
});
