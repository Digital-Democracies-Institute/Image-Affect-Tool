import { Redirect, Stack } from 'expo-router';
import { useSelector } from 'react-redux';
import { selectAuth } from '@/features/authentication/authSlice';

export default function AppLayout() {
    const { user_id } = useSelector(selectAuth);

    if (!user_id) {
        return <Redirect href="/signin" />;
    }

    return (
        <Stack
        screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: "black" },
        }}
        >
            <Stack.Screen name="evaluate/[index]" />            
            <Stack.Screen name="gallery/index" />
            <Stack.Screen name="account/index" />
            <Stack.Screen name="info/index" />
            <Stack.Screen name="visual/index" />
            <Stack.Screen name="landscape/index" />
            <Stack.Screen name="marbling/index" />
            <Stack.Screen name="imageWalls/index" />
            <Stack.Screen name="imageWall/[task_id]" />
            <Stack.Screen name="album/[task_id]" />
            <Stack.Screen name="gumballSession/index" />
            <Stack.Screen name="gumball/[image_id]" />
        </Stack>
    );
}