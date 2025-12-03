import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Colors from '@/constants/color';
import { useFamily } from '@/contexts/FamilyContext';
import { FamilyMember } from '@/types';

export default function FamilyTreeScreen() {
  const { familyMembers } = useFamily();

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'parent':
        return Colors.primary;
      case 'child':
        return Colors.secondary;
      case 'grandchild':
        return '#4CAF50';
      default:
        return Colors.text;
    }
  };

  const renderMember = (member: FamilyMember, level: number = 0) => {
    return (
      <View key={member.id} style={styles.memberContainer}>
        <View style={[styles.memberCard, { marginLeft: level * 40 }]}>
          <TouchableOpacity style={styles.memberContent}>
            {member.profilePhoto ? (
              <Image source={{ uri: member.profilePhoto }} style={styles.memberAvatar} />
            ) : (
              <View style={[styles.memberAvatar, styles.avatarPlaceholder]}>
                <Text style={styles.avatarText}>{member.name[0]}</Text>
              </View>
            )}
            <View style={styles.memberInfo}>
              <Text style={styles.memberName}>{member.name}</Text>
              <Text style={[styles.memberRole, { color: getRoleColor(member.role) }]}>
                {member.role}
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {member.children && member.children.length > 0 && (
          <View style={styles.childrenContainer}>
            {member.children.map((child) => renderMember(child, level + 1))}
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Family Tree</Text>
        <Text style={styles.headerSubtitle}>Three Generations of Rajore Family</Text>
      </View>

      <ScrollView style={styles.scrollView}>
        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: Colors.primary }]} />
            <Text style={styles.legendText}>Parents</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: Colors.secondary }]} />
            <Text style={styles.legendText}>Children</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#4CAF50' }]} />
            <Text style={styles.legendText}>Grandchildren</Text>
          </View>
        </View>

        <View style={styles.treeContainer}>
          {familyMembers.map((member: FamilyMember) => renderMember(member))}
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>
              {familyMembers.filter((m: { role: string; }) => m.role === 'parent').length}
            </Text>
            <Text style={styles.statLabel}>Parents</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>
              {familyMembers
                .flatMap((m: { children: any; }) => m.children || [])
                .filter((c: { role: string; }) => c.role === 'child').length}
            </Text>
            <Text style={styles.statLabel}>Children</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>
              {familyMembers
                .flatMap((m: { children: any; }) => m.children || [])
                .flatMap((c: { children: any; }) => c.children || [])
                .filter((g: { role: string; }) => g.role === 'grandchild').length}
            </Text>
            <Text style={styles.statLabel}>Grandchildren</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: Colors.primary,
  },
  headerSubtitle: {
    fontSize: 14,
    color: Colors.textLight,
    marginTop: 4,
  },
  scrollView: {
    flex: 1,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 16,
    backgroundColor: Colors.white,
    margin: 16,
    borderRadius: 12,
    shadowColor: Colors.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  legendText: {
    fontSize: 12,
    color: Colors.text,
  },
  treeContainer: {
    padding: 16,
  },
  memberContainer: {
    marginBottom: 8,
  },
  memberCard: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 12,
    shadowColor: Colors.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  memberContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  memberAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  avatarPlaceholder: {
    backgroundColor: Colors.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: Colors.white,
    fontSize: 20,
    fontWeight: '600' as const,
  },
  memberInfo: {
    flex: 1,
  },
  memberName: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.text,
  },
  memberRole: {
    fontSize: 14,
    textTransform: 'capitalize' as const,
    marginTop: 4,
  },
  childrenContainer: {
    marginTop: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.white,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: Colors.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statNumber: {
    fontSize: 28,
    fontWeight: '700' as const,
    color: Colors.primary,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.textLight,
    marginTop: 4,
  },
});
