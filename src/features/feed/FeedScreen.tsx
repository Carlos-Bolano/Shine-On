import { MaterialIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  FlatList,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewToken,
} from "react-native";
import { BlobGradient } from "../../components/BlobGradient";
import { GradientBackground } from "../../components/GradientBackground";
import { GrainLevel } from "../../components/GrainOverlay";
import { Typography } from "../../components/Typography";
import { MOCK_CATEGORIES } from "../../core/database/mockData";
import { MockPhrasesRepository } from "../../core/database/mockPhrasesRepository";
import { Category, Phrase } from "../../core/database/types";
import { Storage } from "../../core/storage/storage";
import { BlobGradients, BorderRadius, Colors, PremiumGradients, Spacing } from "../../core/theme";
import { resolveTextColor } from "../../core/theme/quoteStyleTokens";
import { QUOTE_TEXT_SIZES, QuoteTextSizeKey } from "../../core/theme/quoteTextSizes";
import { useTranslation } from "../../core/i18n";

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get("window");
const repository = new MockPhrasesRepository();

const FONT_FAMILY_MAP: Record<string, { variant: any; weight: any }> = {
  poppins: { variant: "poppins", weight: "bold" },
  jakarta: { variant: "display", weight: "bold" },
  dmSerif: { variant: "dmSerif", weight: "regular" },
  serif: { variant: "serif", weight: "regular" },
  playfair: { variant: "playfair", weight: "bold" },
  cormorant: { variant: "cormorant", weight: "bold" },
  lora: { variant: "lora", weight: "semiBold" },
  nunito: { variant: "nunito", weight: "bold" },
  mono: { variant: "mono", weight: "regular" },
};

const AUTHOR_FORMATS: Record<string, (author: string) => string> = {
  dash: (a) => `\u2014 ${a}`,
  by: (a) => `\u2014 by ${a}`,
  name: (a) => a,
  quoted: (a) => `"${a}"`,
};

interface FeedItemProps {
  phrase: Phrase;
  category: Category;
  isLiked: boolean;
  onLike: () => void;
  onCustomize: () => void;
  onShare: () => void;
  handleReset: () => void;
  isActive: boolean;
  itemHeight: number;
}

const FeedItem: React.FC<FeedItemProps> = ({
  phrase,
  category,
  isLiked,
  onLike,
  onCustomize,
  onShare,
  handleReset,
  isActive,
  itemHeight,
}) => {
  const { t, language } = useTranslation();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const likeScale = useRef(new Animated.Value(1)).current;
  const heartBurst = useRef(new Animated.Value(0)).current;
  const lastTap = useRef<number>(0);
  const entryAnim = useRef<Animated.CompositeAnimation | null>(null);
  const burstAnim = useRef<Animated.CompositeAnimation | null>(null);

  const { style } = phrase;
  const fontConfig = FONT_FAMILY_MAP[style.fontFamily] || FONT_FAMILY_MAP.serif;
  const textSizeConfig = QUOTE_TEXT_SIZES[style.fontSize as QuoteTextSizeKey] || QUOTE_TEXT_SIZES.md;
  const textSize = textSizeConfig.typographySize;
  const textLineHeight = textSizeConfig.lineHeight;
  const textColorHex = resolveTextColor(style.textColor);

  const isBlob = BlobGradients.some((b) => b.id === style.backgroundId);
  const blobConfig = BlobGradients.find((b) => b.id === style.backgroundId);
  const premiumConfig = PremiumGradients.find((p) => p.id === style.backgroundId) || PremiumGradients[0];

  useEffect(() => {
    if (isActive) {
      fadeAnim.setValue(0);
      slideAnim.setValue(20);
      entryAnim.current = Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.spring(slideAnim, {
          toValue: 0,
          friction: 10,
          tension: 50,
          useNativeDriver: true,
        }),
      ]);
      entryAnim.current.start();
    } else {
      if (entryAnim.current) {
        entryAnim.current.stop();
        entryAnim.current = null;
      }
      if (burstAnim.current) {
        burstAnim.current.stop();
        burstAnim.current = null;
      }
    }
  }, [isActive]);

  const triggerHeartBurst = () => {
    if (burstAnim.current) {
      burstAnim.current.stop();
    }
    heartBurst.setValue(0);
    burstAnim.current = Animated.sequence([
      Animated.parallel([
        Animated.spring(heartBurst, {
          toValue: 1,
          friction: 4,
          tension: 100,
          useNativeDriver: true,
        }),
        Animated.spring(likeScale, {
          toValue: 1.3,
          friction: 3,
          tension: 100,
          useNativeDriver: true,
        }),
      ]),
      Animated.spring(likeScale, {
        toValue: 1,
        friction: 5,
        useNativeDriver: true,
      }),
      Animated.timing(heartBurst, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]);
    burstAnim.current.start();
  };

  const handleDoubleTap = () => {
    const now = Date.now();
    if (now - lastTap.current < 300) {
      if (!isLiked) {
        onLike();
      }
      triggerHeartBurst();
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    }
    lastTap.current = now;
  };

  const handleLikePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (!isLiked) {
      triggerHeartBurst();
    }
    onLike();
  };

  const heartScale = heartBurst.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 1.4, 1],
  });

  const heartOpacity = heartBurst.interpolate({
    inputRange: [0, 0.3, 1],
    outputRange: [0, 1, 1],
  });

  const contentAlignment =
    style.textAlign === "left" ? "flex-start" : style.textAlign === "right" ? "flex-end" : "center";

  const renderContent = () => (
    <TouchableOpacity activeOpacity={1} onPress={handleDoubleTap} style={styles.itemTouchable}>
      <Animated.View
        style={[
          styles.content,
          {
            alignItems: contentAlignment as any,
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        {style.showQuotes && (
          <View style={styles.quoteMarkContainer}>
            <MaterialIcons
              name="format-quote"
              size={40}
              color={textColorHex}
              style={{ opacity: 0.4 }}
            />
          </View>
        )}

        <Typography
          variant={fontConfig.variant}
          size={textSize as any}
          weight={fontConfig.weight}
          italic={style.fontFamily === "serif" || style.fontFamily === "playfair"}
          color={textColorHex}
          style={[styles.phraseText, { textAlign: style.textAlign as any, lineHeight: textLineHeight }]}
        >
          {language === "es" ? phrase.text.es : phrase.text.en}
        </Typography>

        {phrase.author && phrase.author !== "Unknown" && (
          <View style={[styles.authorContainer, { alignItems: contentAlignment as any }]}>
            <View style={[styles.authorDivider, { backgroundColor: textColorHex, opacity: 0.4 }]} />
            <Typography
              variant="dmSans"
              size="base"
              weight="medium"
              color={textColorHex}
              style={{ opacity: 0.8 }}
            >
              {AUTHOR_FORMATS[style.authorStyle]?.(phrase.author) || phrase.author}
            </Typography>
          </View>
        )}
      </Animated.View>

      <Animated.View
        style={[
          styles.heartBurst,
          {
            opacity: heartOpacity,
            transform: [{ scale: heartScale }],
          },
        ]}
        pointerEvents="none"
      >
        <MaterialIcons name="favorite" size={100} color={Colors.primary} />
      </Animated.View>
    </TouchableOpacity>
  );

  const backgroundStyle = [styles.itemContainer, { height: itemHeight }];

  return (
    <>
      {isBlob && blobConfig ? (
        <BlobGradient
          layers={blobConfig.layers}
          grain={style.showGrain}
          grainLevel={style.grainLevel as GrainLevel}
          style={backgroundStyle}
        >
          {renderContent()}
        </BlobGradient>
      ) : (
        <GradientBackground
          colors={premiumConfig.colors}
          start={premiumConfig.start}
          end={premiumConfig.end}
          grain={style.showGrain}
          grainLevel={style.grainLevel as GrainLevel}
          style={backgroundStyle}
        >
          {renderContent()}
        </GradientBackground>
      )}

      <View style={styles.sideButtons}>
        <View style={styles.buttonGroup}>
          <TouchableOpacity onPress={handleLikePress}>
            <View style={[styles.buttonCircle, isLiked && styles.buttonCircleActive]}>
              <MaterialIcons
                name={isLiked ? "favorite" : "favorite-border"}
                size={24}
                color={isLiked ? "#fff" : Colors.slate[900]}
              />
            </View>
          </TouchableOpacity>
          <Typography size="xs" weight="bold" color={Colors.slate[700]}>
            {phrase.likes.toLocaleString()}
          </Typography>
        </View>

        <View style={styles.buttonGroup}>
          <TouchableOpacity onPress={onCustomize}>
            <View style={styles.buttonCircle}>
              <MaterialIcons name="style" size={24} color={Colors.slate[900]} />
            </View>
          </TouchableOpacity>
          <Typography size="xs" weight="bold" color={Colors.slate[700]}>
            {t("feed.action.customize")}
          </Typography>
        </View>

        <View style={styles.buttonGroup}>
          <TouchableOpacity onPress={onShare}>
            <View style={styles.buttonCircle}>
              <MaterialIcons name="share" size={24} color={Colors.slate[900]} />
            </View>
          </TouchableOpacity>
          <Typography size="xs" weight="bold" color={Colors.slate[700]}>
            {t("feed.action.share")}
          </Typography>
        </View>

        {/* <View style={styles.buttonGroup}>
          <TouchableOpacity onPress={() => handleReset()}>
            <View style={styles.buttonCircle}>
              <MaterialIcons name="delete" size={24} color={Colors.slate[900]} />
            </View>
          </TouchableOpacity>
          <Typography size="xs" weight="bold" color={Colors.slate[700]}>
            Reset
          </Typography>
        </View> */}
      </View>
    </>
  );
};

export default function FeedScreen() {
  const router = useRouter();
  const { t, language } = useTranslation();
  const { categoryIds } = useLocalSearchParams<{ categoryIds?: string }>();
  // Floating capsule nav is absolute-positioned — use full screen height
  // Add bottom padding so action buttons aren't hidden behind the capsule
  const CAPSULE_HEIGHT = 80;
  const itemHeight = SCREEN_HEIGHT;
  const [phrases, setPhrases] = useState<Phrase[]>([]);
  const [likedPhrases, setLikedPhrases] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollRef = useRef<FlatList<Phrase>>(null);

  useEffect(() => {
    const load = async () => {
      const settings = await Storage.getOnboardingSettings();
      const categoryFilter = categoryIds ? [categoryIds] : settings?.selectedCategories;
      const data = await repository.getPhrases(categoryFilter);
      setPhrases(data);
      const liked = await Storage.getLikedPhrases();
      setLikedPhrases(liked);
    };
    load();
  }, [categoryIds]);

  const handleLike = async (phraseId: string) => {
    await Storage.toggleLikedPhrase(phraseId);
    const liked = await Storage.getLikedPhrases();
    setLikedPhrases(liked);
    await repository.toggleLike(phraseId);
    setPhrases((prev) =>
      prev.map((p) =>
        p.id === phraseId ? { ...p, likes: p.likes + (liked.includes(phraseId) ? -1 : 1) } : p,
      ),
    );
  };

  const handleCustomize = (phrase: Phrase) => {
    router.push({
      pathname: "/customizer",
      params: {
        phraseId: phrase.id,
        text: language === "es" ? phrase.text.es : phrase.text.en,
        author: phrase.author,
        style: JSON.stringify(phrase.style),
      },
    });
  };

  const handleShare = async (phrase: Phrase) => {
    try {
      const text = language === "es" ? phrase.text.es : phrase.text.en;
      await Share.share({
        message: `"${text}" — ${phrase.author}\n\nShared via Shine On ✨`,
      });
    } catch {
      // User cancelled or share failed — no action needed
    }
  };

  const handleReset = async () => {
    await Storage.clearOnboardingSettings();
    router.push("/welcome");
  };

  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    if (viewableItems.length > 0 && viewableItems[0].index !== null) {
      setActiveIndex(viewableItems[0].index);
    }
  }).current;

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 50,
  }).current;

  const getCategory = (categoryId: string): Category => {
    return MOCK_CATEGORIES.find((c) => c.id === categoryId) || MOCK_CATEGORIES[0];
  };

  const renderItem = useCallback(
    ({ item, index }: { item: Phrase; index: number }) => (
      <FeedItem
        phrase={item}
        category={getCategory(item.categoryId)}
        isLiked={likedPhrases.includes(item.id)}
        onLike={() => handleLike(item.id)}
        onCustomize={() => handleCustomize(item)}
        onShare={() => handleShare(item)}
        handleReset={handleReset}
        isActive={index === activeIndex}
        itemHeight={itemHeight}
      />
    ),
    [likedPhrases, activeIndex, itemHeight],
  );

  const keyExtractor = useCallback((item: Phrase) => item.id, []);

  return (
    <View style={styles.container}>
      <FlatList
        ref={scrollRef}
        data={phrases}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        pagingEnabled
        showsVerticalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        disableIntervalMomentum
        removeClippedSubviews
        maxToRenderPerBatch={2}
        windowSize={3}
      />

      <View style={styles.header}>
        <View style={styles.headerBadge}>
          <MaterialIcons name="wb-sunny" size={16} color={Colors.primary} />
          <Text style={styles.headerText}>{t("feed.header.badge")}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  itemContainer: {
    height: SCREEN_HEIGHT,
    width: SCREEN_WIDTH,
  },
  itemTouchable: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    alignItems: "center",
    maxWidth: "85%",
    paddingHorizontal: Spacing.sm,
  },
  quoteMarkContainer: {
    marginBottom: Spacing.md,
  },
  quoteMark: {
    fontSize: 64,
    fontFamily: "Lora_400Regular",
    lineHeight: 70,
  },
  phraseText: {},
  authorContainer: {
    marginTop: Spacing.xl,
    gap: Spacing.sm,
  },
  authorDivider: {
    width: 24,
    height: 2,
    borderRadius: 1,
  },
  divider: {
    width: 48,
    height: 4,
    borderRadius: 2,
    marginTop: Spacing.lg,
  },
  heartBurst: {
    position: "absolute",
    zIndex: 10,
  },
  sideButtons: {
    position: "absolute",
    right: Spacing.md,
    // Position above the floating capsule nav (~80px from bottom)
    bottom: 100,
    gap: Spacing.lg,
  },
  buttonGroup: {
    alignItems: "center",
    gap: Spacing.xs,
  },
  buttonCircle: {
    width: 46,
    height: 46,
    borderRadius: 50,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  buttonCircleActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  header: {
    position: "absolute",
    top: Spacing.xxl,
    left: 0,
    right: 0,
    alignItems: "center",
    zIndex: 10,
  },
  headerBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    backgroundColor: "rgba(255, 255, 255, 0.60)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.90)",
  },
  headerText: {
    fontSize: 12,
    fontFamily: "PlusJakartaSans_700Bold",
    color: Colors.slate[600],
    letterSpacing: 2,
    textTransform: "uppercase",
  },
});
