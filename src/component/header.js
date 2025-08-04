import React, { Component } from 'react';
import {
    View,
    StatusBar,
    Image,
    StyleSheet,
    TextInput,
    Text,
    TouchableOpacity
} from 'react-native'
import Icon from 'react-native-vector-icons/Ionicons'
import { CommonActions } from '@react-navigation/native';
export default class header extends Component {
    constructor(props) {
        super(props)
        this.state = {

        }
    }

    backLogin(){
        this.props.navigation.dispatch(
            CommonActions.reset({
                index: 1,
                routes: [
                    { name: 'login' },
                ],
            })
        );
    }

    async onPop() {
        let canGoBack = this.props.navigation.canGoBack()
        LOG('==canGoBack=',canGoBack)
        if(canGoBack){
            this.props.pop?this.props.pop():this.props.navigation.pop()
        }else{
            this.backLogin()
        }
        
    }
    render() {
        let { initObj } = this.props

        return (
            <View style={{ backgroundColor: initObj.bg ? initObj.bg : "#fff" }}>
                <StatusBar barStyle={'dark-content'} translucent={true} backgroundColor={"transparent"} />
                <View style={{ height: 30 }} />
                <View style={styles.header}>
                    {
                        initObj.hideBack ? null :
                            <TouchableOpacity onPress={() => this.onPop()} style={styles.back_icon}>
                                <Icon name='chevron-back-outline' size={25} color="#333333" />
                            </TouchableOpacity>
                    }
                    <Text style={{ fontSize: 15, color: '#333333', fontWeight: 'bold' }}>{initObj.title}</Text>
                    {
                        initObj.rightBtn ?
                            initObj.rightBtn() :
                            null
                    }
                </View>
            </View>
        )
    }
}
const styles = StyleSheet.create({
    header: {
        height: 44,
        alignItems: 'center',
        justifyContent: 'center',
    },
    back_icon: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: 44,
        height: 44,
        alignItems: 'center',
        justifyContent: 'center'
    }
})