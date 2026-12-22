import { useCallback, useEffect, useMemo, useState } from 'react';
import { noteApi } from '../api/noteApi';
import { roomApi } from '../api/roomApi';
import { spaceApi } from '../api/spaceApi';
import { taskApi } from '../api/taskApi';
import { getApiData } from '../constants/studySpaces';

export function useStudyData(notify) {
  const [spaces, setSpaces] = useState([]);
  const [categories, setCategories] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [activeSpace, setActiveSpace] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);

    const [spaceResult, categoryResult, roomResult, favoriteResult] =
      await Promise.allSettled([
        spaceApi.list(),
        spaceApi.categories(),
        roomApi.list(),
        spaceApi.favorites(),
      ]);

    if (spaceResult.status === 'fulfilled') {
      const nextSpaces = getApiData(spaceResult.value);
      setSpaces(nextSpaces);
      setActiveSpace((current) => current ?? nextSpaces[0] ?? null);
    } else {
      notify('Không kết nối được room-service. Kiểm tra máy chủ và database.');
    }

    if (categoryResult.status === 'fulfilled') {
      setCategories(getApiData(categoryResult.value));
    }

    if (roomResult.status === 'fulfilled') {
      setRooms(getApiData(roomResult.value));
    }

    if (favoriteResult.status === 'fulfilled') {
      setFavorites(getApiData(favoriteResult.value));
    }

    setLoading(false);
  }, [notify]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const favoriteIds = useMemo(
    () => new Set(favorites.map((space) => space.id)),
    [favorites],
  );

  const toggleFavorite = useCallback(async (space) => {
    try {
      if (favoriteIds.has(space.id)) {
        await spaceApi.removeFavorite(space.id);
      } else {
        await spaceApi.addFavorite(space.id);
      }

      const response = await spaceApi.favorites();
      setFavorites(getApiData(response));
    } catch (error) {
      const message = error.response?.status === 401
        ? 'Đăng nhập để lưu không gian yêu thích.'
        : 'Chưa cập nhật được yêu thích.';

      notify(message);
    }
  }, [favoriteIds, notify]);

  return {
    activeSpace,
    categories,
    favoriteIds,
    favorites,
    loading,
    rooms,
    setActiveSpace,
    setFavorites,
    spaces,
    toggleFavorite,
    loadData,
  };
}

export function useToolItems(activeTool) {
  const [items, setItems] = useState([]);

  useEffect(() => {
    const api = activeTool === 'tasks'
      ? taskApi
      : activeTool === 'notes'
        ? noteApi
        : null;

    if (!api) return;

    api.list()
      .then((response) => setItems(getApiData(response)))
      .catch(() => setItems([]));
  }, [activeTool]);

  return items;
}
