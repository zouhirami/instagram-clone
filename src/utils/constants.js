import { Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

export const COLORS = {
  primary: '#000',
  white: '#fff',
  gray: '#999',
  lightGray: '#fafafa',
  border: '#dbdbdb'
};

export const SIZES = {
  avatar: 40,
  postImage: width
};
