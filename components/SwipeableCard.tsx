import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Dimensions, Image, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
    interpolate,
    runOnJS,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
} from 'react-native-reanimated';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const DATA = [
    { id: '1', text: 'Card 1', image: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?q=80&w=500&auto=format&fit=crop' },
    { id: '2', text: 'Card 2', image: 'https://images.unsplash.com/photo-1495360010541-f48722b34f7d?q=80&w=500&auto=format&fit=crop' },
    { id: '3', text: 'Card 3', image: 'https://images.unsplash.com/photo-1513245543132-31f507417b26?q=80&w=500&auto=format&fit=crop' },
    { id: '4', text: 'Card 4', image: 'https://images.unsplash.com/photo-1548247416-ec66f4900b2e?q=80&w=500&auto=format&fit=crop' },
];

const SwipeableCard = ({ item, onSwipeComplete, isTopCard }: any) => {
    const translateX = useSharedValue(0);
    const translateY = useSharedValue(0);

    const panGesture = Gesture.Pan()
        .enabled(isTopCard)
        .onUpdate((event) => {
            translateX.value = event.translationX;
            translateY.value = event.translationY;
        })
        .onEnd((event) => {
            if (Math.abs(translateX.value) > SCREEN_WIDTH * 0.3) {
                const direction = translateX.value > 0 ? 1 : -1;
                translateX.value = withSpring(SCREEN_WIDTH * 2 * direction, { velocity: event.velocityX });
                runOnJS(onSwipeComplete)();
            } else {
                translateX.value = withSpring(0);
                translateY.value = withSpring(0);
            }
        });

    const animatedStyle = useAnimatedStyle(() => {
        const rotate = interpolate(translateX.value, [-SCREEN_WIDTH, 0, SCREEN_WIDTH], [-25, 0, 25]);
        return {
            transform: [
                { translateX: translateX.value },
                { translateY: translateY.value },
                { rotate: `${rotate}deg` },
            ],
        };
    });

    const loveStyle = useAnimatedStyle(() => {
        const opacity = interpolate(translateX.value, [0, SCREEN_WIDTH / 4], [0, 1], 'clamp');
        const scale = interpolate(translateX.value, [0, SCREEN_WIDTH / 4], [0.5, 1.2], 'clamp');
        return {
            opacity,
            transform: [{ scale }],
        };
    });

    const nopeStyle = useAnimatedStyle(() => {
        const opacity = interpolate(translateX.value, [-SCREEN_WIDTH / 4, 0], [1, 0], 'clamp');
        const scale = interpolate(translateX.value, [-SCREEN_WIDTH / 4, 0], [1.2, 0.5], 'clamp');
        return {
            opacity,
            transform: [{ scale }],
        };
    });

    return (
        <View style={styles.cardContainer} pointerEvents="box-none">
            <GestureDetector gesture={panGesture}>
                <Animated.View style={[styles.card, animatedStyle]}>
                    
                    <Image source={{ uri: item.image }} style={styles.cardImage} />

                    <View style={styles.textContainer}>
                        <Text style={styles.text}>{item.text}</Text>
                    </View>

                    {/* Icon Love - Muncul di Kiri (Flex-start) saat swipe Kanan */}
                    <Animated.View style={[styles.iconContainer, styles.lovePosition, loveStyle]}>
                        <Ionicons name="heart" size={100} color="#FF5252" />
                    </Animated.View>

                    {/* Icon X - Muncul di Kanan (Flex-end) saat swipe Kiri */}
                    <Animated.View style={[styles.iconContainer, styles.nopePosition, nopeStyle]}>
                        <Ionicons name="close-circle" size={100} color="#FFF" />
                    </Animated.View>

                </Animated.View>
            </GestureDetector>
        </View>
    );
};

export default function App() {
    const [index, setIndex] = useState(0);

    const handleNextCard = () => {
        setIndex((prevIndex) => (prevIndex + 1) % DATA.length);
    };

    const currentCard = DATA[index % DATA.length];
    const nextCard = DATA[(index + 1) % DATA.length];

    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <View style={styles.container}>
                <View style={styles.cardContainer} pointerEvents="none">
                    <View style={[styles.card, { transform: [{ scale: 0.9 }] }]}>
                        <Image source={{ uri: nextCard.image }} style={styles.cardImage} />
                        <View style={styles.textContainer}>
                             <Text style={styles.text}>{nextCard.text}</Text>
                        </View>
                    </View>
                </View>

                <SwipeableCard 
                    key={index} 
                    item={currentCard} 
                    onSwipeComplete={handleNextCard}
                    isTopCard={true}
                />
            </View>
        </GestureHandlerRootView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F7FA',
        justifyContent: 'center',
        alignItems: 'center',
    },
    cardContainer: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'center',
        alignItems: 'center',
    },
    card: {
        width: SCREEN_WIDTH * 0.85, 
        height: SCREEN_HEIGHT * 0.6,
        borderRadius: 25,
        backgroundColor: 'white',
        elevation: 10,
        shadowColor: '#000',
        shadowOpacity: 0.3,
        shadowRadius: 15,
        shadowOffset: { width: 0, height: 10 },
        position: 'absolute',
        overflow: 'hidden',
    },
    cardImage: {
        ...StyleSheet.absoluteFillObject,
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    textContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 20,
        backgroundColor: 'rgba(0,0,0,0.3)',
    },
    text: {
        fontSize: 28,
        fontWeight: 'bold',
        color: 'white',
    },
    iconContainer: {
        position: 'absolute',
        zIndex: 10,
        top: '5%',
    },
    lovePosition: {
        left: '5%', // Posisi di kiri kartu (flex-start)
    },
    nopePosition: {
        right: '5%', // Posisi di kanan kartu (flex-end)
    },
});