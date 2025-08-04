'use strict';
import React, { Component } from 'react';
import { Image, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View, ScrollView, Linking } from 'react-native'
import Header from '../../component/header'
import { CommonActions } from '@react-navigation/native';
import myStorage from '../../common/myStorage'
import Api from '../../api/api'
export default class registerSuc extends Component {
    constructor(props) {
        super(props);
        this.state = {
            phone: ''
        };
    }

    componentDidMount() {
        Api.getSysConfig().then(res => {
            this.setState({
                phone: res.data.customer_phone || ''
            })
        })
    }


    async backHome() {
        await myStorage.removeStorage('userData')
        this.props.navigation.dispatch(
            CommonActions.reset({
                index: 1,
                routes: [
                    { name: 'login' },
                ],
            })
        );
    }

    onPhoneCall() {
        let tel = 'tel:' + this.state.phone
        Linking.openURL(tel)
    }

    render() {
        return (
            <View style={{ flex: 1, backgroundColor: "#fff" }}>
                <Header navigation={this.props.navigation} initObj={{ title: '', hideBack: true }} />
                <View style={{ alignItems: 'center', paddingTop: 75 }}>
                    <Image
                        source={require('../../static/succ.png')}
                        resizeMode={'cover'}
                        style={{ width: 120, height: 120, marginBottom: 15 }}
                    />
                    <Text style={{ fontSize: 20, color: '#333333', fontWeight: 'bold', marginBottom: 15 }}>审核中</Text>
                    {
                        this.state.phone ?
                            <Text style={{ fontSize: 13, color: "#333333" }}>请联系客服进行信息审核，客服电话：<Text style={{ textDecorationLine: 'underline' }} onPress={() => this.onPhoneCall()}>{this.state.phone}</Text></Text> : null
                    }
                    <TouchableOpacity
                        onPress={() => this.backHome()}
                        style={styles.back_btn}>
                        <Text style={{ fontSize: 15, color: "#000000" }}>返回</Text>
                    </TouchableOpacity>
                </View>
            </View>
        )
    }
}
const styles = StyleSheet.create({
    back_btn: {
        marginTop: 60,
        width: 250,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#F1B603',
        alignItems: 'center',
        justifyContent: 'center',
    }
})