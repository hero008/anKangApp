import React, { Component } from 'react';
import { Image, ScrollView, StyleSheet, Text, View, TouchableOpacity, StatusBar, TextInput, FlatList, Linking } from 'react-native'
import Header from '../../component/header'
import Icon from 'react-native-vector-icons/Ionicons'
export default class bindBankState extends Component {
    constructor(props) {
        super()
        this.state = {

        }
    }
    render() {
        return (
            <View style={{ flex: 1, backgroundColor: "#f2f2f2" }}>
                <StatusBar barStyle={'dark-content'} translucent={true} backgroundColor={"transparent"} />
                <Header navigation={this.props.navigation} initObj={{ title: '金康出行' }} />
                <View style={{paddingTop:150,alignItems:'center',justifyContent:'center'}}>
                    <Image
                        source={require('../../static/succ.png')}
                        style={{width:120,height:120,marginBottom:20}}
                    />
                    <Text style={{fontSize:18,color:"#000"}}>提交成功，请耐心等候审核结果</Text>
                </View>
            </View>
        )
    }
}
