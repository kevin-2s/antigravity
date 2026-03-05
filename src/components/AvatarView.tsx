import React from 'react';
import { requireNativeComponent, ViewProps, StyleProp, ViewStyle } from 'react-native';

interface AvatarViewProps extends ViewProps {
    name: string;
    style?: StyleProp<ViewStyle>;
}

const RNAvatarView = requireNativeComponent<AvatarViewProps>('AvatarView');

export const AvatarView: React.FC<AvatarViewProps> = (props) => {
    return <RNAvatarView {...props} />;
};
