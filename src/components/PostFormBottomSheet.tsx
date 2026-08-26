import React, { forwardRef, useCallback, useMemo, useState, useEffect } from 'react';
import { StyleSheet, Text, Pressable, View } from 'react-native';
import {
  BottomSheetModal,
  BottomSheetView,
  BottomSheetTextInput,
  BottomSheetBackdrop,
} from '@gorhom/bottom-sheet';
import { Post } from '../types';

interface PostFormBottomSheetProps {
  initialPost?: Post | null;
  onSubmit: (payload: { title: string; body: string; tags: string[] }) => void;
}

export const PostFormBottomSheet = forwardRef<BottomSheetModal, PostFormBottomSheetProps>(
  ({ initialPost, onSubmit }, ref) => {
    const snapPoints = useMemo(() => ['70%', '90%'], []);

    const [title, setTitle] = useState('');
    const [body, setBody] = useState('');
    const [tagsInput, setTagsInput] = useState('');

    useEffect(() => {
      if (initialPost) {
        setTitle(initialPost.title);
        setBody(initialPost.body);
        setTagsInput(initialPost.tags ? initialPost.tags.join(', ') : '');
      } else {
        setTitle('');
        setBody('');
        setTagsInput('');
      }
    }, [initialPost]);

    const handleSubmit = () => {
      if (!title.trim() || !body.trim()) return;

      const tags = tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      onSubmit({ title, body, tags });
      // @ts-ignore
      ref?.current?.dismiss();
    };

    const renderBackdrop = useCallback(
      (props: any) => (
        <BottomSheetBackdrop
          {...props}
          disappearsOnIndex={-1}
          appearsOnIndex={0}
          opacity={0.5}
        />
      ),
      []
    );

    return (
      <BottomSheetModal
        ref={ref}
        snapPoints={snapPoints}
        backdropComponent={renderBackdrop}
        keyboardBehavior="interactive"
        keyboardBlurBehavior="restore"
      >
        <BottomSheetView style={styles.container}>
          <Text style={styles.heading}>
            {initialPost ? 'Edit post' : 'Create new post'}
          </Text>

          <Text style={styles.label}>Header</Text>
          <BottomSheetTextInput
            style={styles.input}
            value={title}
            onChangeText={setTitle}
            placeholder="Enter title..."
            placeholderTextColor="#94A3B8"
          />

          <Text style={styles.label}>Post's text</Text>
          <BottomSheetTextInput
            style={[styles.input, styles.textArea]}
            value={body}
            onChangeText={setBody}
            placeholder="Enter text..."
            placeholderTextColor="#94A3B8"
            multiline
            numberOfLines={4}
          />

          <Text style={styles.label}>Tags</Text>
          <BottomSheetTextInput
            style={styles.input}
            value={tagsInput}
            onChangeText={setTagsInput}
            placeholder="tech, react, news"
            placeholderTextColor="#94A3B8"
          />

          <Pressable style={styles.submitBtn} onPress={handleSubmit}>
            <Text style={styles.submitText}>
              {initialPost ? 'Save changes' : 'Publish'}
            </Text>
          </Pressable>
        </BottomSheetView>
      </BottomSheetModal>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    padding: 20,
    flex: 1,
  },
  heading: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 6,
    marginTop: 8,
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: '#0F172A',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  submitBtn: {
    backgroundColor: '#2563EB',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 24,
  },
  submitText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});