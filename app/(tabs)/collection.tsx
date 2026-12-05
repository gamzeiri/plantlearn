import { AppHeader, Card, IconButton, Button } from '@/components/ui'
import { layout, radius, spacing, typography } from '@/constants/Tokens'
import { useTheme } from '@/hooks/useTheme'
import { getLevelStats, listCardsByLevel, listCardsByStatus, type SrsCardRecord } from '@/db'
import { useFocusEffect, useRouter } from 'expo-router'
import { useCallback, useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { FlatList, StyleSheet, Text, View, TouchableOpacity, ScrollView } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

/** 
 * VERSION: 2.2 - FORCE REFRESH
 * If you don't see TABS, your app is using a cached version.
 */

type Tab = 'study' | 'my-lists'
type StatusFilter = 'hard' | 'good' | 'easy' | 'again'

export default function CollectionScreen() {
  const theme = useTheme()
  const router = useRouter()
  const { t } = useTranslation()
  const [activeTab, setActiveTab] = useState<Tab>('study')
  const [levelStats, setLevelStats] = useState<{ level: string; total: number; learned: number }[]>([])
  const [statusFilter, setStatusFilter] = useState<StatusFilter | null>(null)
  const [filteredWords, setFilteredWords] = useState<SrsCardRecord[]>([])
  const [loading, setLoading] = useState(true)

  const fetchData = useCallback(async () => {
    setLoading(true)
    const stats = await getLevelStats()
    setLevelStats(stats)
    
    if (activeTab === 'my-lists' && statusFilter) {
      const words = await listCardsByStatus(statusFilter)
      setFilteredWords(words)
    }
    setLoading(false)
  }, [activeTab, statusFilter])

  useFocusEffect(useCallback(() => {
    fetchData()
  }, [fetchData]))

  const renderStudyList = () => (
    <ScrollView contentContainerStyle={styles.scrollContent}>
      {levelStats.map((stat) => {
        const percent = stat.total > 0 ? Math.round((stat.learned / stat.total) * 100) : 0
        return (
          <TouchableOpacity 
            key={stat.level} 
            onPress={() => router.push({ pathname: '/session', params: { level: stat.level } })}
          >
            <Card style={styles.levelCard} tone="muted">
              <View style={styles.levelHeader}>
                <View>
                  <Text style={[typography.h3, { color: theme.text }]}>
                    {stat.level} ({t(`levels.${stat.level}`) || stat.level})
                  </Text>
                  <Text style={[typography.bodySmall, { color: theme.textSecondary }]}>
                    {t('collection.wordCount', { count: stat.total })}
                  </Text>
                </View>
                <Text style={[typography.h3, { color: theme.primary }]}>{percent}%</Text>
              </View>
              <View style={[styles.progressTrack, { backgroundColor: theme.surfaceAlt }]}>
                <View 
                  style={[
                    styles.progressFill, 
                    { backgroundColor: theme.primary, width: `${percent}%` }
                  ]} 
                />
              </View>
            </Card>
          </TouchableOpacity>
        )
      })}
    </ScrollView>
  )

  const renderMyLists = () => (
    <View style={styles.flex}>
      <View style={styles.filterRow}>
        {(['hard', 'good', 'easy', 'again'] as StatusFilter[]).map((f) => (
          <TouchableOpacity
            key={f}
            onPress={() => setStatusFilter(f)}
            style={[
              styles.filterBtn,
              { backgroundColor: statusFilter === f ? theme.primary + '20' : theme.surfaceAlt },
              statusFilter === f && { borderColor: theme.primary }
            ]}
          >
            <Text style={[
              typography.caption, 
              { color: statusFilter === f ? theme.primary : theme.textSecondary, fontWeight: '600' }
            ]}>
              {t(`status.${f}`)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {statusFilter && filteredWords.length > 0 && (
        <View style={styles.practiceHeader}>
          <Button 
            title={t('collection.practiceList', { status: t(`status.${statusFilter}`) })} 
            onPress={() => router.push({ pathname: '/session', params: { status: statusFilter } })}
            style={styles.practiceBtn}
          />
        </View>
      )}

      <FlatList
        data={filteredWords}
        keyExtractor={item => String(item.id)}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={[typography.body, { color: theme.textSecondary }]}>
              {statusFilter ? t('collection.emptyList') : t('collection.selectFilter')}
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <Card style={styles.wordCard} tone="muted">
            <View style={styles.wordRow}>
              <View style={styles.wordCopy}>
                <Text style={[typography.body, { color: theme.text, fontWeight: '600' }]}>
                  {item.word}
                </Text>
                <Text style={[typography.bodySmall, { color: theme.textSecondary }]}>
                  {item.meaning}
                </Text>
              </View>
              <View style={styles.meta}>
                <View style={[styles.badge, { backgroundColor: theme.primary + '20' }]}>
                  <Text style={[typography.caption, { color: theme.primary }]}>{item.level}</Text>
                </View>
              </View>
            </View>
          </Card>
        )}
      />
    </View>
  )

  return (
    <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={{ paddingHorizontal: layout.screenGutter }}>
        <AppHeader
          action={
            <IconButton
              icon="settings"
              label={t('home.openSettings')}
              onPress={() => router.push('/settings' as any)}
            />
          }
          eyebrow={t('tabs.collection')}
          title={t('collection.title')}
        />
      </View>

      <View style={styles.tabs}>
        <TouchableOpacity 
          onPress={() => setActiveTab('study')}
          style={[styles.tab, activeTab === 'study' && { borderBottomColor: theme.primary }]}
        >
          <Text style={[
            typography.body, 
            { color: activeTab === 'study' ? theme.primary : theme.textSecondary, fontWeight: '600' }
          ]}>
            {t('collection.studyList')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          onPress={() => setActiveTab('my-lists')}
          style={[styles.tab, activeTab === 'my-lists' && { borderBottomColor: theme.primary }]}
        >
          <Text style={[
            typography.body, 
            { color: activeTab === 'my-lists' ? theme.primary : theme.textSecondary, fontWeight: '600' }
          ]}>
            {t('collection.myLists')}
          </Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'study' ? renderStudyList() : renderMyLists()}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  tabs: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
    marginBottom: spacing.md,
    paddingHorizontal: layout.screenGutter,
  },
  tab: {
    paddingVertical: spacing.md,
    marginRight: spacing.lg,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  scrollContent: {
    paddingHorizontal: layout.screenGutter,
    paddingBottom: spacing.xxl,
  },
  list: {
    paddingBottom: spacing.xxl,
    paddingHorizontal: layout.screenGutter,
  },
  levelCard: {
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  levelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressTrack: {
    height: 8,
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radius.full,
  },
  practiceHeader: {
    paddingHorizontal: layout.screenGutter,
    marginBottom: spacing.md,
  },
  practiceBtn: {
    width: '100%',
  },
  filterRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    paddingHorizontal: layout.screenGutter,
    marginBottom: spacing.md,
  },
  filterBtn: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  wordCard: {
    marginBottom: spacing.sm,
  },
  wordRow: {
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  wordCopy: {
    flex: 1,
    gap: 2,
  },
  meta: {
    alignItems: 'flex-end',
  },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.full,
  },
  empty: {
    padding: spacing.xl,
    alignItems: 'center',
  }
})
