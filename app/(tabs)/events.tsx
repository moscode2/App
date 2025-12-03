import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Calendar, Clock, MapPin, Plus, X } from 'lucide-react-native';
import Colors from '@/constants/color';
import { useAuth } from '@/contexts/AuthContext';
import { useFamily } from '@/contexts/FamilyContext';
import { Event } from '@/types';

export default function EventsScreen() {
  const { user } = useAuth();
  const { events, addEvent, rsvpEvent } = useFamily();
  const [showModal, setShowModal] = useState<boolean>(false);
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [date, setDate] = useState<string>('');
  const [time, setTime] = useState<string>('');
  const [location, setLocation] = useState<string>('');

  const handleCreateEvent = async () => {
    if (!title || !description || !date) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    await addEvent({
      title,
      description,
      date,
      time: time || undefined,
      location: location || undefined,
      reminder: true,
    });

    setTitle('');
    setDescription('');
    setDate('');
    setTime('');
    setLocation('');
    setShowModal(false);
  };

  const handleRsvp = async (eventId: string, status: 'yes' | 'no' | 'maybe') => {
    await rsvpEvent(eventId, status);
  };

  const getUserRsvp = (event: Event) => {
    if (!user) return null;
    const rsvp = event.rsvps.find((r) => r.userId === user.id);
    return rsvp?.status || null;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const renderEvent = (event: Event) => {
    const userRsvp = getUserRsvp(event);
    const isCreator = user?.id === event.createdBy;

    return (
      <View key={event.id} style={styles.eventCard}>
        <View style={styles.eventHeader}>
          <Text style={styles.eventTitle}>{event.title}</Text>
          {isCreator && <View style={styles.creatorBadge}>
            <Text style={styles.creatorBadgeText}>Created by you</Text>
          </View>}
        </View>

        <Text style={styles.eventDescription}>{event.description}</Text>

        <View style={styles.eventDetails}>
          <View style={styles.eventDetail}>
            <Calendar color={Colors.textLight} size={16} />
            <Text style={styles.eventDetailText}>{formatDate(event.date)}</Text>
          </View>

          {event.time && (
            <View style={styles.eventDetail}>
              <Clock color={Colors.textLight} size={16} />
              <Text style={styles.eventDetailText}>{event.time}</Text>
            </View>
          )}

          {event.location && (
            <View style={styles.eventDetail}>
              <MapPin color={Colors.textLight} size={16} />
              <Text style={styles.eventDetailText}>{event.location}</Text>
            </View>
          )}
        </View>

        <View style={styles.rsvpContainer}>
          <Text style={styles.rsvpLabel}>Will you attend?</Text>
          <View style={styles.rsvpButtons}>
            <TouchableOpacity
              style={[
                styles.rsvpButton,
                userRsvp === 'yes' && styles.rsvpButtonYes,
              ]}
              onPress={() => handleRsvp(event.id, 'yes')}
            >
              <Text
                style={[
                  styles.rsvpButtonText,
                  userRsvp === 'yes' && styles.rsvpButtonTextActive,
                ]}
              >
                Yes
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.rsvpButton,
                userRsvp === 'maybe' && styles.rsvpButtonMaybe,
              ]}
              onPress={() => handleRsvp(event.id, 'maybe')}
            >
              <Text
                style={[
                  styles.rsvpButtonText,
                  userRsvp === 'maybe' && styles.rsvpButtonTextActive,
                ]}
              >
                Maybe
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.rsvpButton,
                userRsvp === 'no' && styles.rsvpButtonNo,
              ]}
              onPress={() => handleRsvp(event.id, 'no')}
            >
              <Text
                style={[
                  styles.rsvpButtonText,
                  userRsvp === 'no' && styles.rsvpButtonTextActive,
                ]}
              >
                No
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.attendeesInfo}>
          <Text style={styles.attendeesText}>
            {event.attendees.length} {event.attendees.length === 1 ? 'person' : 'people'} attending
          </Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Family Events</Text>
          <Text style={styles.headerSubtitle}>Upcoming gatherings & celebrations</Text>
        </View>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setShowModal(true)}
        >
          <Plus color={Colors.white} size={24} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView}>
        {events.length === 0 ? (
          <View style={styles.emptyState}>
            <Calendar color={Colors.textLight} size={64} />
            <Text style={styles.emptyStateText}>No events yet</Text>
            <Text style={styles.emptyStateSubtext}>
              Create your first family event!
            </Text>
          </View>
        ) : (
          events.map((event) => renderEvent(event))
        )}
      </ScrollView>

      <Modal
        visible={showModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowModal(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Create Event</Text>
            <TouchableOpacity onPress={() => setShowModal(false)}>
              <X color={Colors.text} size={24} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <Text style={styles.label}>Event Title *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., Family Dinner"
              placeholderTextColor={Colors.placeholder}
              value={title}
              onChangeText={setTitle}
            />

            <Text style={styles.label}>Description *</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="What's the event about?"
              placeholderTextColor={Colors.placeholder}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
            />

            <Text style={styles.label}>Date * (YYYY-MM-DD)</Text>
            <TextInput
              style={styles.input}
              placeholder="2024-12-25"
              placeholderTextColor={Colors.placeholder}
              value={date}
              onChangeText={setDate}
            />

            <Text style={styles.label}>Time (Optional)</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., 6:00 PM"
              placeholderTextColor={Colors.placeholder}
              value={time}
              onChangeText={setTime}
            />

            <Text style={styles.label}>Location (Optional)</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., Home"
              placeholderTextColor={Colors.placeholder}
              value={location}
              onChangeText={setLocation}
            />

            <TouchableOpacity
              style={styles.createButton}
              onPress={handleCreateEvent}
            >
              <Text style={styles.createButtonText}>Create Event</Text>
            </TouchableOpacity>
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  eventCard: {
    backgroundColor: Colors.white,
    margin: 16,
    padding: 16,
    borderRadius: 12,
    shadowColor: Colors.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  eventHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  eventTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: Colors.text,
    flex: 1,
  },
  creatorBadge: {
    backgroundColor: Colors.accent,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  creatorBadgeText: {
    fontSize: 10,
    color: Colors.primary,
    fontWeight: '600' as const,
  },
  eventDescription: {
    fontSize: 14,
    color: Colors.textLight,
    marginBottom: 12,
  },
  eventDetails: {
    gap: 8,
    marginBottom: 16,
  },
  eventDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  eventDetailText: {
    fontSize: 14,
    color: Colors.text,
  },
  rsvpContainer: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: 12,
  },
  rsvpLabel: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.text,
    marginBottom: 8,
  },
  rsvpButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  rsvpButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    backgroundColor: Colors.white,
  },
  rsvpButtonYes: {
    backgroundColor: Colors.success,
    borderColor: Colors.success,
  },
  rsvpButtonMaybe: {
    backgroundColor: Colors.secondary,
    borderColor: Colors.secondary,
  },
  rsvpButtonNo: {
    backgroundColor: Colors.error,
    borderColor: Colors.error,
  },
  rsvpButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.text,
  },
  rsvpButtonTextActive: {
    color: Colors.white,
  },
  attendeesInfo: {
    marginTop: 12,
  },
  attendeesText: {
    fontSize: 12,
    color: Colors.textLight,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.text,
    marginTop: 16,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: Colors.textLight,
    marginTop: 8,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: Colors.text,
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.text,
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    backgroundColor: Colors.inputBackground,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    color: Colors.text,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  createButton: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 40,
  },
  createButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600' as const,
  },
});
